import { useState, useEffect } from 'react';
import { api } from '../api';
import ListingCard from '../components/ListingCard';
import { 
  Sparkles, 
  Search, 
  MapPin, 
  Building2, 
  Home, 
  Star, 
  ChevronRight, 
  RotateCcw,
  ArrowRight,
  Loader2,
  TrendingUp,
  IndianRupee
} from 'lucide-react';

export default function Recommend() {
  const [form, setForm] = useState({
    budget: 8000,
    location: '',
    neighbourhoodGroup: '',
    roomType: '',
    minRating: '',
    limit: 12
  });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  async function go(e) {
    if (e) e.preventDefault();
    setErr('');
    setLoading(true);
    setHasSearched(true);
    
    try {
      const params = {};
      if (form.budget) params.budget = form.budget;
      if (form.location) params.location = form.location;
      if (form.neighbourhoodGroup) params.neighbourhoodGroup = form.neighbourhoodGroup;
      if (form.roomType) params.roomType = form.roomType;
      if (form.minRating !== '') params.minRating = form.minRating;
      params.limit = form.limit;
      
      const data = await api.recommend(params);
      setListings(data.listings || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  // Initial load
  useEffect(() => {
    go();
  }, []);

  const resetFilters = () => {
    setForm({
      budget: 8000,
      location: '',
      neighbourhoodGroup: '',
      roomType: '',
      minRating: '',
      limit: 12
    });
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>AI-Powered Recommendations</h1>
          <p className="muted" style={{ marginTop: '0.5rem' }}>
            Personalized stays in India based on your preferences and budget
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge--primary">
            <Sparkles size={14} style={{ display: 'inline', marginRight: '4px' }} />
            ML Optimized
          </span>
        </div>
      </div>

      <div className="card shadow-lg mb-8" style={{ border: 'none', background: 'var(--bg)' }}>
        <form className="form p-2" onSubmit={go}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <IndianRupee size={16} /> Max Nightly Budget
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type="number"
                  placeholder="e.g. 5000"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  style={{ paddingRight: '3rem' }}
                />
                <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: '0.875rem' }}>INR</span>
              </div>
            </div>

            <div>
              <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={16} /> City / Metro Area
              </label>
              <select
                className="input select"
                value={form.neighbourhoodGroup}
                onChange={(e) => setForm({ ...form, neighbourhoodGroup: e.target.value })}
              >
                <option value="">All Indian Metros</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi">Delhi</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Chennai">Chennai</option>
                <option value="Kolkata">Kolkata</option>
                <option value="Pune">Pune</option>
                <option value="Jaipur">Jaipur</option>
              </select>
            </div>

            <div>
              <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Home size={16} /> Stay Type
              </label>
              <select
                className="input select"
                value={form.roomType}
                onChange={(e) => setForm({ ...form, roomType: e.target.value })}
              >
                <option value="">Any room type</option>
                <option value="Entire home/apt">Entire Home</option>
                <option value="Private room">Private Room</option>
                <option value="Shared room">Shared Space</option>
                <option value="Hotel room">Hotel Room</option>
              </select>
            </div>
          </div>

          <div className="recommend-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <div className="flex gap-4">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <label style={{ fontWeight: 500, fontSize: '0.8125rem', color: 'var(--muted)' }}>Min Rating:</label>
                <input
                  className="input"
                  type="number"
                  step="0.1"
                  min={0}
                  max={5}
                  placeholder="0.0"
                  value={form.minRating}
                  onChange={(e) => setForm({ ...form, minRating: e.target.value })}
                  style={{ width: '80px', height: '36px' }}
                />
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
            
            <button type="submit" className="btn btn--primary btn--lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Find my top picks
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {err && (
        <div className="alert alert--error mb-8">
          {err}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '6rem 0' }}>
          <div className="spinner" style={{ margin: '0 auto 1.5rem' }} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Curating your recommendations...</h2>
          <p className="muted">Our ML model is scoring listings based on your preferences.</p>
        </div>
      ) : listings.length > 0 ? (
        <div className="animate-fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} className="text-primary" />
              Recommended for you
            </h2>
            <p className="muted small">
              Showing top {listings.length} matches
            </p>
          </div>
          <div className="grid-cards">
            {listings.map((l) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
        </div>
      ) : hasSearched ? (
        <div className="card empty-state">
          <div className="empty-state__icon">
            <Search size={48} style={{ color: 'var(--muted)' }} />
          </div>
          <h2 className="empty-state__title">No matches found</h2>
          <p className="empty-state__desc">
            We couldn't find any stays matching all your criteria. Try increasing your budget or changing the location.
          </p>
          <button className="btn btn--primary" onClick={resetFilters}>Clear all filters</button>
        </div>
      ) : null}
    </div>
  );
}
