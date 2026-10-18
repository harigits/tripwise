export function Spinner({ text = 'Loading destinations...' }) {
  return (
    <div className="spinner-container" role="status">
      <div className="spinner"></div>
      <p className="spinner-text">{text}</p>
    </div>
  );
}

export function EmptyState({
  icon = '🔍',
  title = 'No results found',
  text = 'Try a different search or adjust your filters.',
  ctaText,
  ctaLink,
  onCtaClick,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-text">{text}</p>
      {ctaText && (
        ctaLink ? (
          <a href={ctaLink} className="empty-cta">{ctaText}</a>
        ) : (
          <button className="empty-cta" onClick={onCtaClick}>{ctaText}</button>
        )
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state">
      <div className="error-icon">⚠️</div>
      <h3 className="error-title">Something went wrong</h3>
      <p className="error-text">{message || 'An unexpected error occurred. Please try again.'}</p>
      {onRetry && (
        <button className="retry-btn" onClick={onRetry}>
          🔄 Try Again
        </button>
      )}
    </div>
  );
}
