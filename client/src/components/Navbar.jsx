import { NavLink, useLocation } from 'react-router-dom';

export default function Navbar({ itineraryCount }) {
  const location = useLocation();

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-logo" aria-label="TripWise Home">
          <span className="navbar-logo-icon">🌍</span>
          <span>TripWise</span>
        </NavLink>

        <div className="navbar-links">
          <NavLink
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            🔍 Explore
          </NavLink>
          <NavLink
            to="/itinerary"
            className={`nav-link ${location.pathname === '/itinerary' ? 'active' : ''}`}
          >
            🗺️ My Trip
            {itineraryCount > 0 && (
              <span className="nav-badge">{itineraryCount}</span>
            )}
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
