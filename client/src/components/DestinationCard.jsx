import { useNavigate } from 'react-router-dom';

const categoryEmoji = {
  historic: '🏛️',
  natural: '🌿',
  cultural: '🎭',
  architecture: '🏰',
  religion: '⛪',
  industrial: '🏭',
  sport: '⚽',
  amusements: '🎢',
  foods: '🍽️',
  shops: '🛍️',
  default: '📍',
};

function getCategoryEmoji(kinds) {
  if (!kinds) return categoryEmoji.default;
  const k = kinds.toLowerCase();
  for (const [key, emoji] of Object.entries(categoryEmoji)) {
    if (k.includes(key)) return emoji;
  }
  return categoryEmoji.default;
}

function formatCategory(kinds) {
  if (!kinds) return 'Place';
  const primary = kinds.split(',')[0];
  return primary
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function renderStars(rate) {
  const stars = Math.min(Math.max(Math.round(rate || 0), 0), 5);
  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
}

export default function DestinationCard({ destination }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/destination/${destination.xid}`);
  };

  return (
    <article className="destination-card" onClick={handleClick} tabIndex={0} role="link"
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-label={`View details for ${destination.name}`}
    >
      <div className="card-image-wrapper">
        {destination.preview?.source ? (
          <img
            className="card-image"
            src={destination.preview.source}
            alt={destination.name}
            loading="lazy"
          />
        ) : (
          <div className="card-image-placeholder">
            {getCategoryEmoji(destination.kinds)}
          </div>
        )}
        <span className="card-category">
          {formatCategory(destination.kinds)}
        </span>
        {destination.rate > 0 && (
          <span className="card-rating">
            {renderStars(destination.rate)}
          </span>
        )}
      </div>
      <div className="card-body">
        <h3 className="card-title">{destination.name}</h3>
        <p className="card-location">
          📍 {destination.point ? `${destination.point.lat.toFixed(2)}, ${destination.point.lon.toFixed(2)}` : 'Unknown'}
        </p>
      </div>
    </article>
  );
}
