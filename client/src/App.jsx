import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Toast, { useToasts } from './components/Toast';
import ExplorePage from './pages/ExplorePage';
import DetailsPage from './pages/DetailsPage';
import ItineraryPage from './pages/ItineraryPage';
import { getItinerary, removeFromItinerary, updateItineraryNotes } from './services/api';
import './index.css';

function App() {
  const [itinerary, setItinerary] = useState([]);
  const [itineraryXids, setItineraryXids] = useState(new Set());
  const { toasts, addToast, removeToast } = useToasts();

  // Fetch itinerary on mount
  useEffect(() => {
    const fetchItinerary = async () => {
      try {
        const res = await getItinerary();
        const items = res.data || [];
        setItinerary(items);
        setItineraryXids(new Set(items.map((i) => i.xid)));
      } catch (err) {
        console.error('Failed to load itinerary:', err);
      }
    };
    fetchItinerary();
  }, []);

  const handleAddToItinerary = useCallback((item) => {
    setItinerary((prev) => [item, ...prev]);
    setItineraryXids((prev) => new Set([...prev, item.xid]));
  }, []);

  const handleRemoveFromItinerary = useCallback(async (xid) => {
    await removeFromItinerary(xid);
    setItinerary((prev) => prev.filter((i) => i.xid !== xid));
    setItineraryXids((prev) => {
      const next = new Set(prev);
      next.delete(xid);
      return next;
    });
  }, []);

  const handleUpdateNotes = useCallback(async (xid, notes) => {
    await updateItineraryNotes(xid, notes);
    setItinerary((prev) =>
      prev.map((i) => (i.xid === xid ? { ...i, notes } : i))
    );
  }, []);

  return (
    <Router>
      <div className="app">
        <Navbar itineraryCount={itinerary.length} />
        <Routes>
          <Route
            path="/"
            element={<ExplorePage addToast={addToast} />}
          />
          <Route
            path="/destination/:xid"
            element={
              <DetailsPage
                itineraryXids={itineraryXids}
                onAdd={handleAddToItinerary}
                onRemove={handleRemoveFromItinerary}
                addToast={addToast}
              />
            }
          />
          <Route
            path="/itinerary"
            element={
              <ItineraryPage
                itinerary={itinerary}
                onRemove={handleRemoveFromItinerary}
                onUpdateNotes={handleUpdateNotes}
                addToast={addToast}
              />
            }
          />
        </Routes>

        {/* Footer */}
        <footer className="footer">
          <div className="container">
            <p className="footer-text">
              Built with ❤️ for <span>TripWise</span> — Smart Travel Planner
            </p>
          </div>
        </footer>

        {/* Toast notifications */}
        <Toast toasts={toasts} removeToast={removeToast} />
      </div>
    </Router>
  );
}

export default App;
