import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDestinationDetails, addToItinerary } from '../services/api';
import WeatherWidget from '../components/WeatherWidget';
import { Spinner, ErrorState } from '../components/StateComponents';

function formatCategory(kinds) {
  if (!kinds) return [];
  return kinds
    .split(',')
    .filter((k) => k.trim())
    .map((k) =>
      k.trim().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    )
    .slice(0, 8);
}

export default function DetailsPage({ itineraryXids, onAdd, onRemove, addToast }) {
  const { xid } = useParams();
  const navigate = useNavigate();
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [notes, setNotes] = useState('');

  const isInItinerary = itineraryXids.has(xid);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getDestinationDetails(xid);
        setPlace(res.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load destination details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [xid]);

  const handleAddToTrip = async () => {
    if (!place || isInItinerary || adding) return;

    try {
      setAdding(true);
      const item = {
        xid: place.xid,
        name: place.name,
        kinds: place.kinds || '',
        point: place.point,
        image: place.preview?.source || place.image || '',
        description:
          place.wikipedia_extracts?.text ||
          place.info?.descr ||
          '',
        city: place.address?.city || place.address?.town || '',
        country: place.address?.country || '',
        rate: place.rate || 0,
        notes: notes.trim(),
      };

      await addToItinerary(item);
      onAdd(item);
      addToast(`${place.name} added to your trip!`, 'success');
      setNotes('');
    } catch (err) {
      const msg =
        err.response?.data?.error || 'Failed to add to itinerary';
      addToast(msg, 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveFromTrip = async () => {
    if (!place || !isInItinerary || adding) return;

    try {
      setAdding(true);
      await onRemove(place.xid);
      addToast(`${place.name} removed from your trip`, 'success');
    } catch (err) {
      addToast('Failed to remove from itinerary', 'error');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className="details-page container"><Spinner text="Loading details..." /></div>;
  if (error) return (
    <div className="details-page container">
      <ErrorState message={error} onRetry={() => window.location.reload()} />
    </div>
  );
  if (!place) return null;

  const description =
    place.wikipedia_extracts?.text ||
    place.info?.descr ||
    'No description available for this destination.';

  const imageUrl = place.preview?.source || place.image || '';
  const categories = formatCategory(place.kinds);

  return (
    <main className="details-page">
      <div className="container">
        {/* Back button */}
        <button className="details-back" onClick={() => navigate(-1)}>
          ← Back to Explore
        </button>

        {/* Header image */}
        <div className="details-header">
          {imageUrl ? (
            <img className="details-header-image" src={imageUrl} alt={place.name} />
          ) : (
            <div className="details-header-placeholder">🏔️</div>
          )}
          <div className="details-header-overlay">
            <h1 className="details-name">{place.name}</h1>
            <p className="details-location">
              📍 {place.address?.city || place.address?.town || ''}{' '}
              {place.address?.country ? `, ${place.address.country}` : ''}
              {!place.address?.city && !place.address?.country && place.point
                ? `${place.point.lat.toFixed(4)}, ${place.point.lon.toFixed(4)}`
                : ''}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="details-content">
          {/* Main content */}
          <div className="details-main">
            {/* Description */}
            <div className="details-section">
              <h2 className="details-section-title">📖 About</h2>
              <p className="details-description">{description}</p>
            </div>

            {/* Categories */}
            {categories.length > 0 && (
              <div className="details-section">
                <h2 className="details-section-title">🏷️ Categories</h2>
                <div className="details-tags">
                  {categories.map((cat, i) => (
                    <span className="details-tag" key={i}>
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Map coordinates */}
            {place.point && (
              <div className="details-section">
                <h2 className="details-section-title">📍 Location</h2>
                <p className="details-description">
                  Latitude: {place.point.lat.toFixed(6)}<br />
                  Longitude: {place.point.lon.toFixed(6)}
                </p>
                {place.url && (
                  <a
                    href={place.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      marginTop: '0.75rem',
                      color: 'var(--color-primary-light)',
                      fontWeight: 500,
                    }}
                  >
                    🔗 View on Wikipedia →
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="details-sidebar">
            {/* Itinerary action card */}
            <div className="details-section" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
              <h3 className="details-section-title" style={{ marginTop: 0 }}>🗺️ Trip Planner</h3>
              {isInItinerary ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{
                    padding: '0.75rem 1rem',
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    color: 'var(--color-success)',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    textAlign: 'center'
                  }}>
                    ✅ Added to Your Itinerary
                  </div>
                  <button
                    className="details-back"
                    style={{ width: '100%', textAlign: 'center', borderColor: 'rgba(239, 68, 68, 0.4)', color: 'var(--color-danger)' }}
                    onClick={handleRemoveFromTrip}
                    disabled={adding}
                  >
                    {adding ? '⏳ Removing...' : '🗑️ Remove from Trip'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <textarea
                    placeholder="Add personal notes (e.g. Best time to visit, ticket details)..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={500}
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      fontFamily: 'inherit',
                      fontSize: '0.875rem',
                      resize: 'vertical'
                    }}
                  />
                  <button
                    className="add-to-trip-btn"
                    onClick={handleAddToTrip}
                    disabled={adding}
                    style={{ width: '100%' }}
                  >
                    {adding ? '⏳ Adding...' : '➕ Add to My Trip'}
                  </button>
                </div>
              )}
            </div>

            {/* Weather */}
            {place.point && (
              <WeatherWidget lat={place.point.lat} lon={place.point.lon} />
            )}

            {/* Quick Info */}
            <div className="details-section">
              <h3 className="details-section-title">ℹ️ Quick Info</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                {place.rate > 0 && (
                  <p style={{ color: 'var(--text-secondary)' }}>
                    ⭐ Rating: {'★'.repeat(place.rate)}{'☆'.repeat(Math.max(0, 5 - place.rate))}
                  </p>
                )}
                {place.address?.road && (
                  <p style={{ color: 'var(--text-secondary)' }}>
                    🏠 {place.address.road}
                    {place.address.house_number ? ` ${place.address.house_number}` : ''}
                  </p>
                )}
                {place.address?.postcode && (
                  <p style={{ color: 'var(--text-secondary)' }}>
                    📮 {place.address.postcode}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
