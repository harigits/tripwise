const express = require('express');
const fs = require('fs');
const path = require('path');
const ItineraryItem = require('../models/ItineraryItem');
const { getDBStatus } = require('../config/db');
const router = express.Router();

const DATA_FILE = path.join(__dirname, '..', 'data', 'itinerary_store.json');

// Helper to load persistent local store
function loadLocalItinerary() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.warn('Failed to read local itinerary store:', err.message);
  }
  return [];
}

// Helper to save persistent local store
function saveLocalItinerary(items) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
  } catch (err) {
    console.warn('Failed to save local itinerary store:', err.message);
  }
}

let localItinerary = loadLocalItinerary();

// @route   GET /api/itinerary
// @desc    Get all itinerary items
router.get('/', async (req, res, next) => {
  try {
    if (getDBStatus()) {
      const items = await ItineraryItem.find().sort({ addedAt: -1 });
      return res.json({
        success: true,
        count: items.length,
        data: items,
      });
    }

    // Local persistent store
    res.json({
      success: true,
      count: localItinerary.length,
      data: [...localItinerary].reverse(),
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/itinerary/:xid
// @desc    Get a single itinerary item by xid
router.get('/:xid', async (req, res, next) => {
  try {
    const { xid } = req.params;

    if (getDBStatus()) {
      const item = await ItineraryItem.findOne({ xid });
      if (!item) {
        return res.status(404).json({ success: false, error: 'Item not found in itinerary' });
      }
      return res.json({ success: true, data: item });
    }

    const item = localItinerary.find((i) => i.xid === xid);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item not found in itinerary' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/itinerary
// @desc    Add a destination to the itinerary
// @body    { xid, name, kinds, point: { lat, lon }, image, description, city, country, rate, notes }
router.post('/', async (req, res, next) => {
  try {
    const { xid, name, kinds, point, image, description, city, country, rate, notes } = req.body;

    if (!xid || !name || !point || point.lat === undefined || point.lon === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: xid, name, point.lat, point.lon',
      });
    }

    if (getDBStatus()) {
      const item = await ItineraryItem.create({
        xid,
        name,
        kinds: kinds || '',
        point,
        image: image || '',
        description: description || '',
        city: city || '',
        country: country || '',
        rate: rate || 0,
        notes: notes || '',
      });

      return res.status(201).json({
        success: true,
        data: item,
      });
    }

    // Local persistent store fallback
    const existingIndex = localItinerary.findIndex((i) => i.xid === xid);
    if (existingIndex !== -1) {
      return res.status(409).json({
        success: false,
        error: 'This destination is already in your itinerary',
      });
    }

    const newItem = {
      _id: 'local_' + Date.now(),
      xid,
      name,
      kinds: kinds || '',
      point,
      image: image || '',
      description: description || '',
      city: city || '',
      country: country || '',
      rate: rate || 0,
      notes: notes || '',
      addedAt: new Date().toISOString(),
    };

    localItinerary.push(newItem);
    saveLocalItinerary(localItinerary);

    res.status(201).json({
      success: true,
      data: newItem,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/itinerary/:xid
// @desc    Update notes or details for an itinerary item
// @body    { notes }
router.patch('/:xid', async (req, res, next) => {
  try {
    const { xid } = req.params;
    const { notes } = req.body;

    if (getDBStatus()) {
      const item = await ItineraryItem.findOneAndUpdate(
        { xid },
        { $set: { notes: notes || '' } },
        { new: true, runValidators: true }
      );

      if (!item) {
        return res.status(404).json({
          success: false,
          error: 'Item not found in itinerary',
        });
      }

      return res.json({
        success: true,
        data: item,
      });
    }

    // Local persistent store fallback
    const item = localItinerary.find((i) => i.xid === xid);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Item not found in itinerary',
      });
    }

    item.notes = notes || '';
    saveLocalItinerary(localItinerary);

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/itinerary/:xid
// @desc    Remove a destination from the itinerary
router.delete('/:xid', async (req, res, next) => {
  try {
    const { xid } = req.params;

    if (getDBStatus()) {
      const item = await ItineraryItem.findOneAndDelete({ xid });

      if (!item) {
        return res.status(404).json({
          success: false,
          error: 'Item not found in itinerary',
        });
      }

      return res.json({
        success: true,
        message: 'Removed from itinerary',
        data: item,
      });
    }

    // Local persistent store fallback
    const index = localItinerary.findIndex((i) => i.xid === xid);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Item not found in itinerary',
      });
    }

    const removed = localItinerary.splice(index, 1)[0];
    saveLocalItinerary(localItinerary);

    res.json({
      success: true,
      message: 'Removed from itinerary',
      data: removed,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
