import { useState, useEffect } from 'react';
import { searchDestinations } from '../services/api';
import DestinationCard from '../components/DestinationCard';
import FilterBar from '../components/FilterBar';
import { Spinner, EmptyState, ErrorState } from '../components/StateComponents';

const POPULAR_CITIES = [
  { name: 'Paris', emoji: '🗼' },
  { name: 'Tokyo', emoji: '🗾' },
  { name: 'New York', emoji: '🗽' },
  { name: 'Rome', emoji: '🏛️' },
  { name: 'London', emoji: '🎡' },
  { name: 'Bali', emoji: '🏝️' },
  { name: 'Chennai', emoji: '🛕' },
  { name: 'Sydney', emoji: '🦘' },
];

export default function ExplorePage({ addToast }) {
  const [query, setQuery] = useState('');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('rate');
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [searchedQuery, setSearchedQuery] = useState('');

  const LIMIT = 12;

  const fetchDestinations = async (searchQuery, cat, sort, newOffset = 0, append = false) => {
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      setError(null);

      const params = {
        q: searchQuery.trim(),
        kinds: cat || undefined,
        sort,
        limit: LIMIT,
        offset: newOffset,
      };

      const res = await searchDestinations(params);

      if (append) {
        setDestinations((prev) => [...prev, ...(res.data || [])]);
      } else {
        setDestinations(res.data || []);
      }
      setTotal(res.total || 0);
      setOffset(newOffset);
      setSearchedQuery(searchQuery.trim());
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to fetch destinations');
      if (!append) setDestinations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    if (query.trim()) {
      fetchDestinations(query, category, sortBy, 0, false);
    }
  };

  const handleQuickSearch = (cityName) => {
    setQuery(cityName);
    fetchDestinations(cityName, category, sortBy, 0, false);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (searchedQuery) {
      fetchDestinations(searchedQuery, cat, sortBy, 0, false);
    }
  };

  const handleSortChange = (sort) => {
    setSortBy(sort);
    if (searchedQuery) {
      fetchDestinations(searchedQuery, category, sort, 0, false);
    }
  };

  const handleLoadMore = () => {
    const newOffset = offset + LIMIT;
    fetchDestinations(searchedQuery, category, sortBy, newOffset, true);
  };

  // Load default results on first visit
  useEffect(() => {
    fetchDestinations('Paris', '', 'rate', 0, false);
    setQuery('Paris');
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">
            Discover Your Next<br />
            <span className="gradient-text">Adventure</span>
          </h1>
          <p className="hero-subtitle">
            Explore thousands of destinations worldwide. Search, discover, and build
            your perfect travel itinerary — all in one place.
          </p>

          {/* Search Bar */}
          <form className="search-container" onSubmit={handleSearch}>
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                type="text"
                placeholder="Search a city or destination..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search destinations"
                id="search-input"
              />
              <button type="submit" className="search-btn" id="search-button">
                Explore
              </button>
            </div>
          </form>

          {/* Quick search chips */}
          {!searchedQuery && (
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city.name}
                  className="filter-chip"
                  onClick={() => handleQuickSearch(city.name)}
                >
                  {city.emoji} {city.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Results Section */}
      <section className="container">
        {searchedQuery && (
          <>
            <FilterBar
              activeCategory={category}
              onCategoryChange={handleCategoryChange}
              sortBy={sortBy}
              onSortChange={handleSortChange}
            />

            {/* Result count */}
            {!loading && destinations.length > 0 && (
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                Showing {destinations.length} of {total} results for "<strong style={{ color: 'var(--text-secondary)' }}>{searchedQuery}</strong>"
              </p>
            )}
          </>
        )}

        {/* Loading */}
        {loading && destinations.length === 0 && (
          <Spinner text={`Searching for destinations in "${query}"...`} />
        )}

        {/* Error */}
        {error && !loading && (
          <ErrorState
            message={error}
            onRetry={() => fetchDestinations(searchedQuery || query, category, sortBy)}
          />
        )}

        {/* Empty state */}
        {!loading && !error && searchedQuery && destinations.length === 0 && (
          <EmptyState
            icon="🏜️"
            title="No destinations found"
            text={`We couldn't find places for "${searchedQuery}". Try a different city or adjust filters.`}
          />
        )}

        {/* Destination grid */}
        {destinations.length > 0 && (
          <>
            <div className="destination-grid">
              {destinations.map((dest) => (
                <DestinationCard key={dest.xid} destination={dest} />
              ))}
            </div>

            {/* Load More */}
            {destinations.length < total && (
              <div className="load-more-container">
                <button
                  className="load-more-btn"
                  onClick={handleLoadMore}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : `Load More (${total - destinations.length} remaining)`}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
