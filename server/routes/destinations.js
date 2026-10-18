const express = require('express');
const axios = require('axios');
const router = express.Router();
const mockDestinations = require('../data/mockDestinations');

const BASE_URL = 'https://api.opentripmap.com/0.1/en/places';

const hasValidApiKey = () => {
  const key = process.env.OPENTRIPMAP_API_KEY;
  return key && key.trim() !== '' && key !== 'your_opentripmap_api_key_here';
};

// Filter and sort mock destinations helper
function filterAndSortMock(q, kinds, sort) {
  let list = [...mockDestinations];
  if (q) {
    const qLower = q.toLowerCase();
    list = list.filter((p) =>
      p.name.toLowerCase().includes(qLower) ||
      (p.address?.city && p.address.city.toLowerCase().includes(qLower)) ||
      (p.address?.country && p.address.country.toLowerCase().includes(qLower)) ||
      (p.kinds && p.kinds.toLowerCase().includes(qLower))
    );
  }
  if (kinds) {
    const kindArr = kinds.split(',').map((k) => k.trim().toLowerCase());
    list = list.filter((p) =>
      p.kinds && kindArr.some((k) => p.kinds.toLowerCase().includes(k))
    );
  }
  applySort(list, sort);
  return list;
}

function applySort(list, sort) {
  if (sort === 'name') {
    list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  } else if (sort === 'rate') {
    list.sort((a, b) => (b.rate || 0) - (a.rate || 0));
  } else if (sort === 'distance') {
    list.sort((a, b) => (a.dist || 0) - (b.dist || 0));
  }
}

// Fetch real places dynamically using Open-Meteo Geocoding + Wikipedia API (free, no auth required)
async function fetchWikiPlacesForCity(cityName, kinds) {
  try {
    const geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: cityName, count: 1, language: 'en', format: 'json' },
      timeout: 6000,
    });

    const cityData = geoRes.data?.results?.[0];
    if (!cityData) return [];

    const { latitude, longitude, name: resolvedCity, country } = cityData;

    // Fetch attractions/landmarks around coordinates from Wikipedia (max gsradius is 10000m)
    const wikiGeoRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        list: 'geosearch',
        gscoord: `${latitude}|${longitude}`,
        gsradius: 10000,
        gslimit: 24,
        format: 'json',
      },
      headers: { 'User-Agent': 'TripWise/1.0 (travel-planner)' },
      timeout: 6000,
    });

    const geoPlaces = wikiGeoRes.data?.query?.geosearch || [];
    if (geoPlaces.length === 0) return [];

    // Filter out coordinates of the city itself
    const relevantPlaces = geoPlaces.filter(
      (p) => p.title.toLowerCase() !== resolvedCity.toLowerCase()
    );

    const pageIds = relevantPlaces.slice(0, 16).map((p) => p.pageid).join('|');
    if (!pageIds) return [];

    // Fetch extract, image and page info
    const detailsRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        prop: 'extracts|pageimages|info',
        inprop: 'url',
        exintro: 1,
        explaintext: 1,
        exsentences: 3,
        piprop: 'thumbnail',
        pithumbsize: 600,
        pageids: pageIds,
        format: 'json',
      },
      headers: { 'User-Agent': 'TripWise/1.0 (travel-planner)' },
      timeout: 8000,
    });

    const pages = detailsRes.data?.query?.pages || {};
    const geoMap = new Map(relevantPlaces.map((p) => [p.pageid, p]));

    const places = Object.values(pages).map((pg, index) => {
      const geo = geoMap.get(pg.pageid) || {};
      const titleLower = pg.title.toLowerCase();

      // Deduce categories
      let deducedKinds = 'cultural,historic';
      if (/park|garden|lake|river|mountain|beach|forest|hill/i.test(titleLower)) {
        deducedKinds = 'natural,cultural';
      } else if (/temple|church|cathedral|mosque|shrine|basilica/i.test(titleLower)) {
        deducedKinds = 'religion,historic,architecture';
      } else if (/museum|gallery|theatre|theater|opera/i.test(titleLower)) {
        deducedKinds = 'cultural,museums,historic';
      } else if (/castle|palace|fort|tower|bridge|monument/i.test(titleLower)) {
        deducedKinds = 'architecture,historic,monuments';
      } else if (/market|mall|bazaar|square|street/i.test(titleLower)) {
        deducedKinds = 'shops,cultural,amusements';
      }

      return {
        xid: `wiki_${pg.pageid}`,
        name: pg.title,
        kinds: deducedKinds,
        rate: Math.max(3, 7 - Math.floor(index / 3)),
        dist: Math.round(geo.dist || 1000 + index * 500),
        point: {
          lat: geo.lat || latitude,
          lon: geo.lon || longitude,
        },
        preview: pg.thumbnail ? { source: pg.thumbnail.source } : null,
        wikipedia_extracts: { text: pg.extract || '' },
        address: {
          city: resolvedCity,
          country: country || '',
        },
        url: pg.fullurl || `https://en.wikipedia.org/?curid=${pg.pageid}`,
      };
    });

    if (kinds) {
      const kindArr = kinds.split(',').map((k) => k.trim().toLowerCase());
      return places.filter((p) =>
        kindArr.some((k) => p.kinds.toLowerCase().includes(k))
      );
    }

    return places;
  } catch (err) {
    console.warn('Wikipedia places fetch error:', err.message);
    return [];
  }
}

// Fetch single Wikipedia place by pageid
async function fetchWikiPlaceDetails(pageId) {
  try {
    const detailsRes = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        prop: 'extracts|pageimages|info|coordinates',
        inprop: 'url',
        explaintext: 1,
        piprop: 'thumbnail',
        pithumbsize: 800,
        pageids: pageId,
        format: 'json',
      },
      headers: { 'User-Agent': 'TripWise/1.0 (travel-planner)' },
      timeout: 8000,
    });

    const page = detailsRes.data?.query?.pages?.[pageId];
    if (!page || page.missing !== undefined) return null;

    const coords = page.coordinates?.[0] || {};
    return {
      xid: `wiki_${page.pageid}`,
      name: page.title,
      kinds: 'cultural,historic,architecture',
      rate: 6,
      point: {
        lat: coords.lat || 0,
        lon: coords.lon || 0,
      },
      preview: page.thumbnail ? { source: page.thumbnail.source } : null,
      wikipedia_extracts: { text: page.extract || '' },
      url: page.fullurl || `https://en.wikipedia.org/?curid=${page.pageid}`,
      address: {},
    };
  } catch (err) {
    console.warn('Wikipedia page details error:', err.message);
    return null;
  }
}

// @route   GET /api/destinations
// @desc    Search destinations by name or discover by coordinates
// @query   q (search term), lat, lon, radius (meters), kinds, sort, limit, offset
router.get('/', async (req, res, next) => {
  const {
    q,
    lat,
    lon,
    radius = 50000,
    kinds,
    sort = 'rate',
    limit = 20,
    offset = 0,
  } = req.query;

  const apiKey = process.env.OPENTRIPMAP_API_KEY;
  let places = [];

  // 1. Try live OpenTripMap API if API key is present
  if (hasValidApiKey()) {
    try {
      if (q) {
        const geoRes = await axios.get(`${BASE_URL}/geoname`, {
          params: { name: q, apikey: apiKey },
          timeout: 6000,
        });

        if (geoRes.data && geoRes.data.lat && geoRes.data.lon) {
          const placesRes = await axios.get(`${BASE_URL}/radius`, {
            params: {
              radius: Number(radius),
              lon: geoRes.data.lon,
              lat: geoRes.data.lat,
              kinds: kinds || undefined,
              rate: '2',
              limit: 100,
              apikey: apiKey,
              format: 'json',
            },
            timeout: 8000,
          });
          places = placesRes.data || [];
        }
      } else if (lat && lon) {
        const placesRes = await axios.get(`${BASE_URL}/radius`, {
          params: {
            radius: Number(radius),
            lon: Number(lon),
            lat: Number(lat),
            kinds: kinds || undefined,
            rate: '2',
            limit: 100,
            apikey: apiKey,
            format: 'json',
          },
          timeout: 8000,
        });
        places = placesRes.data || [];
      }
    } catch (apiErr) {
      console.warn(`OpenTripMap API error (${apiErr.message}), falling back to curated/dynamic sources.`);
      places = [];
    }
  }

  // 2. If no places found yet, check curated mock dataset
  if (!places || places.length === 0) {
    places = filterAndSortMock(q, kinds, sort);
  }

  // 3. If mock dataset has no matches and a query was provided, dynamically query real places
  if ((!places || places.length === 0) && q && q.trim()) {
    const dynamicPlaces = await fetchWikiPlacesForCity(q.trim(), kinds);
    if (dynamicPlaces.length > 0) {
      places = dynamicPlaces;
      applySort(places, sort);
    }
  }

  // Filter out places without names
  places = (places || []).filter((p) => p.name && p.name.trim() !== '');

  // Sort
  applySort(places, sort);

  // Pagination
  const total = places.length;
  const paginatedPlaces = places.slice(Number(offset), Number(offset) + Number(limit));

  res.json({
    success: true,
    total,
    offset: Number(offset),
    limit: Number(limit),
    data: paginatedPlaces,
  });
});

// @route   GET /api/destinations/:xid
// @desc    Get detailed information about a specific place
router.get('/:xid', async (req, res, next) => {
  const { xid } = req.params;
  const apiKey = process.env.OPENTRIPMAP_API_KEY;

  // 1. If OpenTripMap key is configured and not a wiki ID, try live API
  if (hasValidApiKey() && !xid.startsWith('wiki_')) {
    try {
      const response = await axios.get(`${BASE_URL}/xid/${xid}`, {
        params: { apikey: apiKey },
        timeout: 6000,
      });

      if (response.data && response.data.xid) {
        return res.json({
          success: true,
          data: response.data,
        });
      }
    } catch (apiErr) {
      console.warn(`OpenTripMap xid fetch error (${apiErr.message}), checking fallbacks.`);
    }
  }

  // 2. Check mock destinations
  const found = mockDestinations.find((p) => p.xid === xid);
  if (found) {
    return res.json({
      success: true,
      data: found,
    });
  }

  // 3. If it's a dynamic Wikipedia place ID
  if (xid.startsWith('wiki_')) {
    const pageId = xid.replace('wiki_', '');
    const wikiPlace = await fetchWikiPlaceDetails(pageId);
    if (wikiPlace) {
      return res.json({
        success: true,
        data: wikiPlace,
      });
    }
  }

  res.status(404).json({
    success: false,
    error: 'Destination not found',
  });
});

module.exports = router;

