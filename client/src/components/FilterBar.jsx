const CATEGORIES = [
  { key: '', label: 'All', emoji: '🌐' },
  { key: 'historic', label: 'Historic', emoji: '🏛️' },
  { key: 'natural', label: 'Nature', emoji: '🌿' },
  { key: 'cultural', label: 'Cultural', emoji: '🎭' },
  { key: 'architecture', label: 'Architecture', emoji: '🏰' },
  { key: 'religion', label: 'Religious', emoji: '⛪' },
  { key: 'amusements', label: 'Entertainment', emoji: '🎢' },
  { key: 'foods', label: 'Food', emoji: '🍽️' },
  { key: 'shops', label: 'Shopping', emoji: '🛍️' },
];

const SORT_OPTIONS = [
  { value: 'rate', label: 'Top Rated' },
  { value: 'name', label: 'Name (A-Z)' },
  { value: 'distance', label: 'Nearest' },
];

export default function FilterBar({ activeCategory, onCategoryChange, sortBy, onSortChange }) {
  return (
    <div className="filter-bar">
      <div className="filter-chips" role="group" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            className={`filter-chip ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => onCategoryChange(cat.key)}
            aria-pressed={activeCategory === cat.key}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>
      <select
        className="sort-select"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        aria-label="Sort destinations"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
