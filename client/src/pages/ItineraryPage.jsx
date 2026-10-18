import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/StateComponents';

function formatCategory(kinds) {
  if (!kinds) return 'Place';
  const primary = kinds.split(',')[0];
  return primary
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function ItineraryPage({ itinerary, onRemove, onUpdateNotes, addToast }) {
  const navigate = useNavigate();
  const [editingXid, setEditingXid] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const handleRemove = async (item) => {
    try {
      await onRemove(item.xid);
      addToast(`${item.name} removed from your trip`, 'success');
    } catch (err) {
      addToast('Failed to remove item', 'error');
    }
  };

  const handleStartEdit = (item, e) => {
    e.stopPropagation();
    setEditingXid(item.xid);
    setNoteText(item.notes || '');
  };

  const handleSaveNote = async (item, e) => {
    e.stopPropagation();
    try {
      setSavingNote(true);
      await onUpdateNotes(item.xid, noteText.trim());
      setEditingXid(null);
      addToast('Note updated!', 'success');
    } catch (err) {
      addToast('Failed to save note', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleCancelEdit = (e) => {
    e.stopPropagation();
    setEditingXid(null);
    setNoteText('');
  };

  if (itinerary.length === 0) {
    return (
      <main className="itinerary-page">
        <div className="container">
          <div className="itinerary-header">
            <h1 className="itinerary-title">🗺️ My Trip</h1>
            <p className="itinerary-subtitle">Your personal travel itinerary</p>
          </div>
          <EmptyState
            icon="✈️"
            title="Your itinerary is empty"
            text="Start exploring destinations and add them to your trip planner!"
            ctaText="🔍 Explore Destinations"
            onCtaClick={() => navigate('/')}
          />
        </div>
      </main>
    );
  }

  const uniqueCities = new Set(itinerary.map((i) => i.city).filter(Boolean)).size;

  return (
    <main className="itinerary-page">
      <div className="container">
        <div className="itinerary-header">
          <h1 className="itinerary-title">🗺️ My Trip</h1>
          <p className="itinerary-subtitle">
            {itinerary.length} destination{itinerary.length !== 1 ? 's' : ''} in your itinerary
          </p>
        </div>

        {/* Trip Stats Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary-light)' }}>
              {itinerary.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Planned Stops
            </div>
          </div>

          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#38bdf8' }}>
              {uniqueCities || 1}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Cities & Regions
            </div>
          </div>

          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b' }}>
              ⭐ {itinerary.filter((i) => i.rate > 0).length}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Top-Rated Landmarks
            </div>
          </div>
        </div>

        {/* Itinerary List */}
        <div className="itinerary-list">
          {itinerary.map((item, index) => (
            <article
              key={item.xid}
              className="itinerary-item"
              onClick={() => navigate(`/destination/${item.xid}`)}
              style={{ cursor: 'pointer' }}
            >
              <div style={{
                position: 'absolute',
                top: '0.75rem',
                left: '0.75rem',
                width: '1.75rem',
                height: '1.75rem',
                borderRadius: '50%',
                background: 'var(--color-primary)',
                color: '#fff',
                fontSize: '0.8rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2,
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
              }}>
                {index + 1}
              </div>

              <div className="itinerary-item-image">
                {item.image ? (
                  <img src={item.image} alt={item.name} loading="lazy" />
                ) : (
                  <div className="itinerary-item-image-placeholder">🏔️</div>
                )}
              </div>

              <div className="itinerary-item-info">
                <h3 className="itinerary-item-name">{item.name}</h3>
                <p className="itinerary-item-category">
                  {formatCategory(item.kinds)}
                  {item.city ? ` · ${item.city}` : ''}
                  {item.country ? `, ${item.country}` : ''}
                </p>

                {/* Personal Notes Display & Inline Editor */}
                {editingXid === item.xid ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                  >
                    <textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add personal notes for this stop..."
                      rows={2}
                      maxLength={500}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--text-primary)',
                        fontSize: '0.85rem',
                        fontFamily: 'inherit'
                      }}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="search-btn"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                        onClick={(e) => handleSaveNote(item, e)}
                        disabled={savingNote}
                      >
                        {savingNote ? 'Saving...' : '💾 Save Note'}
                      </button>
                      <button
                        className="details-back"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', margin: 0 }}
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    {item.notes ? (
                      <span style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        background: 'rgba(255, 255, 255, 0.04)',
                        padding: '0.25rem 0.6rem',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: '3px solid var(--color-primary)'
                      }}>
                        📝 {item.notes}
                      </span>
                    ) : null}
                    <button
                      onClick={(e) => handleStartEdit(item, e)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--color-primary-light)',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        padding: '0.2rem 0.4rem',
                        textDecoration: 'underline'
                      }}
                    >
                      {item.notes ? '✏️ Edit Note' : '➕ Add Note'}
                    </button>
                  </div>
                )}
              </div>

              <div className="itinerary-item-actions">
                <button
                  className="remove-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(item);
                  }}
                  aria-label={`Remove ${item.name} from itinerary`}
                >
                  🗑️ Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
