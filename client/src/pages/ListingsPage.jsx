import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ListingCard from '../components/ListingCard';
import { 
  Search, 
  MapPin, 
  Home, 
  Bed, 
  Plus, 
  Minus, 
  RotateCcw, 
  Users, 
  ChevronDown, 
  ChevronUp,
  SlidersHorizontal,
  LocateFixed,
  Building2
} from 'lucide-react';

export default function ListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [q, setQ] = useState({ 
    location: '', minPrice: '', maxPrice: '', roomType: '', 
    roomCategory: '', maxOccupancy: '', isShared: '', search: ''
  });

  const [geoLoading, setGeoLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (q.location) params.set('location', q.location);
        if (q.search) params.set('search', q.search);
        if (q.minPrice) params.set('minPrice', q.minPrice);
        if (q.maxPrice) params.set('maxPrice', q.maxPrice);
        if (q.roomType) params.set('roomType', q.roomType);
        if (q.roomCategory) params.set('roomCategory', q.roomCategory);
        if (q.maxOccupancy) params.set('maxOccupancy', q.maxOccupancy);
        if (q.isShared !== '') params.set('isShared', q.isShared);
        const qs = params.toString();
        const data = await api.listings(qs ? `?${qs}` : '');
        setListings(data.listings || []);
        setErr('');
      } catch (e) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [q]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        const city = data.address.city || data.address.state_district || '';
        setQ({ ...q, location: city });
      } catch (e) {
        console.error(e);
      } finally {
        setGeoLoading(false);
      }
    });
  };

  const applyQuickFilter = (type, value) => {
    if (type === 'price') {
      setQ({ ...q, minPrice: value[0], maxPrice: value[1] });
    }
  };

  const resetFilters = () => {
    setQ({
      location: '', minPrice: '', maxPrice: '', roomType: '', 
      roomCategory: '', maxOccupancy: '', isShared: '', search: ''
    });
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Find your next stay</h1>
          <p className="muted" style={{ marginTop: '0.5rem' }}>Discover perfect spaces across India</p>
        </div>
        {user && (
          <Link to="/listings/new" className="btn btn--primary btn--lg">
            <Plus size={20} />
            Become a host
          </Link>
        )}
      </div>

      <div className="search-experience card">
        <div className="search-bar-main">
          <div className="search-input-group">
            <span className="search-icon">
              <Search size={20} />
            </span>
            <input
              className="search-input"
              placeholder="Search by location, landmark, or city..."
              value={q.location || q.search}
              onChange={(e) => setQ({ ...q, location: e.target.value, search: '' })}
            />
            <button 
              className={`btn-geo ${geoLoading ? 'loading' : ''}`}
              onClick={useCurrentLocation}
              title="Use current location"
            >
              <LocateFixed size={20} />
            </button>
          </div>
          <button className="btn btn--primary btn--lg">
            <Search size={18} />
            Search
          </button>
        </div>

        <div className="filter-chips">
          <button 
            className="filter-chip" 
            onClick={() => applyQuickFilter('price', [1000, 3000])}
          >
            ₹1k – 3k
          </button>
          <button 
            className="filter-chip" 
            onClick={() => applyQuickFilter('price', [3000, 7000])}
          >
            ₹3k – 7k
          </button>
          <button 
            className="filter-chip" 
            onClick={() => setQ({ ...q, roomType: 'Entire home/apt' })}
          >
            <Home size={14} /> Entire Place
          </button>
          <button 
            className="filter-chip" 
            onClick={() => setQ({ ...q, roomType: 'Private room' })}
          >
            <Bed size={14} /> Private Room
          </button>
          <button 
            className="filter-chip" 
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <SlidersHorizontal size={14} />
            {showAdvanced ? 'Less filters' : 'More filters'}
            {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {(q.minPrice || q.maxPrice || q.roomType || q.roomCategory || q.maxOccupancy) && (
            <button 
              className="filter-chip"
              onClick={resetFilters}
              style={{ color: 'var(--accent)' }}
            >
              <RotateCcw size={14} /> Clear all
            </button>
          )}
        </div>

        {showAdvanced && (
          <div className="advanced-filters animate-fade-in">
            <div className="filter-row">
              <div>
                <label style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
                  Min Price (₹)
                </label>
                <input 
                  type="number" 
                  placeholder="No min" 
                  className="input" 
                  value={q.minPrice} 
                  onChange={e => setQ({...q, minPrice: e.target.value})} 
                />
              </div>
              <div>
                <label style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
                  Max Price (₹)
                </label>
                <input 
                  type="number" 
                  placeholder="No max" 
                  className="input" 
                  value={q.maxPrice} 
                  onChange={e => setQ({...q, maxPrice: e.target.value})} 
                />
              </div>
              <div>
                <label style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
                  <Users size={14} style={{ display: 'inline', marginRight: '0.25rem' }} /> Guests
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button 
                    className="btn btn--ghost btn--sm btn--icon" 
                    onClick={() => setQ({...q, maxOccupancy: Math.max(1, (parseInt(q.maxOccupancy) || 1) - 1)})}
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{ fontWeight: 600, minWidth: '24px', textAlign: 'center' }}>{q.maxOccupancy || 1}</span>
                  <button 
                    className="btn btn--ghost btn--sm btn--icon" 
                    onClick={() => setQ({...q, maxOccupancy: (parseInt(q.maxOccupancy) || 1) + 1})}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
              <div>
                <label style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
                  <Building2 size={14} style={{ display: 'inline', marginRight: '0.25rem' }} /> Room Category
                </label>
                <select 
                  className="input select" 
                  value={q.roomCategory} 
                  onChange={e => setQ({...q, roomCategory: e.target.value})}
                >
                  <option value="">Any category</option>
                  <option value="separate">Separate Room</option>
                  <option value="combined">Combined Property</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {err && (
        <div className="alert alert--error">
          {err}
        </div>
      )}
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
          <p className="muted" style={{ marginTop: '1rem' }}>Finding the best stays for you...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state__icon">
            <Building2 size={48} style={{ color: 'var(--muted)' }} />
          </div>
          <h2 className="empty-state__title">No stays found</h2>
          <p className="empty-state__desc">Try adjusting your filters or search in a different location.</p>
          <button className="btn btn--primary" onClick={resetFilters}>Clear all filters</button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
            <p className="muted small">
              <strong style={{ color: 'var(--text)' }}>{listings.length}</strong> stays found in India
            </p>
          </div>
          <div className="grid-cards">
            {listings.map((l) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
