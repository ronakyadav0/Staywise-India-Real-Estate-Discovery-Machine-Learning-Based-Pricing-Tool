import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { formatPredictedNight } from '../format';
import { 
  Sparkles, 
  MapPin, 
  TrendingUp, 
  Info, 
  Calculator, 
  Building, 
  Home, 
  Bed, 
  Users, 
  CheckCircle, 
  Search, 
  Zap, 
  LocateFixed, 
  Target,
  Clock,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

export default function Predict() {
  const [form, setForm] = useState({
    location: '',
    neighbourhoodGroup: '',
    roomType: 'Entire home/apt',
    numberOfReviews: 12,
    availability: 200,
    isFlexible: false,
    budgetType: 'Mid-range'
  });
  
  const [cities, setCities] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showLocalityDropdown, setShowLocalityDropdown] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  
  const localityRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.cities();
        setCities(data);
      } catch (e) {
        console.error('Failed to load cities:', e);
      }
    })();
  }, []);

  useEffect(() => {
    if (form.neighbourhoodGroup) {
      const cityData = cities.find(c => c.city === form.neighbourhoodGroup);
      setLocalities(cityData ? cityData.localities : []);
    } else {
      setLocalities([]);
    }
  }, [form.neighbourhoodGroup, cities]);

  const handleLocalityChange = (val) => {
    setForm({ ...form, location: val });
    if (val.trim().length > 1) {
      const filtered = localities.filter(l => 
        l.name.toLowerCase().includes(val.toLowerCase())
      );
      setSuggestions(filtered);
      setShowLocalityDropdown(true);
    } else {
      setSuggestions([]);
      setShowLocalityDropdown(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setErr('Geolocation is not supported by your browser');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        
        const city = data.address.city || data.address.state_district || '';
        const suburb = data.address.suburb || data.address.neighbourhood || '';
        
        setForm({ ...form, neighbourhoodGroup: city, location: suburb });
        setGeoLoading(false);
      } catch (e) {
        setErr('Failed to detect address');
        setGeoLoading(false);
      }
    }, () => {
      setErr('Location access denied');
      setGeoLoading(false);
    });
  };

  const handleFlexible = async (e) => {
    const checked = e.target.checked;
    setForm({ ...form, isFlexible: checked });
    if (checked) {
      setLoading(true);
      try {
        const suggested = await api.suggestLocality({ 
          city: form.neighbourhoodGroup,
          budget: form.budgetType 
        });
        if (suggested.length > 0) {
          setForm(prev => ({ ...prev, location: suggested[0].name }));
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
  };

  async function getCoords(query) {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', India')}&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        return {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon)
        };
      }
    } catch (e) {
      console.error('Geocoding error:', e);
    }
    return null;
  }

  async function run(e) {
    e.preventDefault();
    setLoading(true);
    setErr('');
    setResult(null);
    try {
      const query = `${form.location || form.neighbourhoodGroup}`;
      let coords = await getCoords(query);
      
      if (!coords) {
        coords = { latitude: 19.0760, longitude: 72.8777 }; // Default Mumbai
      }

      const payload = {
        location: form.location || 'Central',
        neighbourhoodGroup: form.neighbourhoodGroup || 'Unknown',
        roomType: form.roomType,
        numberOfReviews: form.numberOfReviews,
        availability: form.availability,
        latitude: coords.latitude,
        longitude: coords.longitude
      };

      const data = await api.predict(payload);
      setResult({ ...data, usedCoords: coords });
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page narrow">
      <div className="predict-header text-center mb-10">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-primary/10 rounded-full">
            <Sparkles size={48} className="text-primary" />
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-2">Find Fair Prices</h1>
        <p className="muted text-lg">Predict rental rates using AI and local demand data.</p>
      </div>

      {err && (
        <div className="error-banner mb-6 flex items-center gap-2">
          <AlertCircle size={20} />
          <span>{err}</span>
        </div>
      )}

      <form className="card form modern-form shadow-xl p-8" onSubmit={run}>
        <div className="form-section mb-8">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2 border-b pb-2">
            <MapPin size={22} className="text-primary" />
            Location Details
          </h3>
          
          <div className="grid grid-cols-1 gap-6">
            <div className="city-selector">
              <label className="text-sm font-bold uppercase text-gray-500 block mb-2">Select City</label>
              <div className="relative">
                <Building size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select 
                  className="input pl-10"
                  value={form.neighbourhoodGroup}
                  onChange={(e) => setForm({ ...form, neighbourhoodGroup: e.target.value, location: '' })}
                >
                  <option value="">-- Choose City --</option>
                  {cities.map(c => <option key={c.city} value={c.city}>{c.city}</option>)}
                </select>
              </div>
            </div>

            <div className="locality-autocomplete relative">
              <label className="text-sm font-bold uppercase text-gray-500 block mb-2">Locality / Area</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    className="input pl-10"
                    placeholder="e.g. Gomti Nagar, or leave blank"
                    value={form.location}
                    onChange={(e) => handleLocalityChange(e.target.value)}
                    onFocus={() => form.location && setShowLocalityDropdown(true)}
                  />
                </div>
                <button 
                  type="button" 
                  className="btn btn--ghost border border-gray-200 flex items-center gap-2 px-4" 
                  onClick={useCurrentLocation}
                  disabled={geoLoading}
                >
                  <LocateFixed size={18} className={geoLoading ? 'animate-spin' : ''} />
                  <span>{geoLoading ? '...' : 'Detect'}</span>
                </button>
              </div>

              {showLocalityDropdown && suggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-2xl overflow-hidden">
                  {suggestions.map(s => (
                    <div 
                      key={s.name} 
                      className="p-3 hover:bg-gray-50 cursor-pointer flex justify-between items-center border-b last:border-0"
                      onClick={() => {
                        setForm({ ...form, location: s.name });
                        setShowLocalityDropdown(false);
                      }}
                    >
                      <div>
                        <div className="font-bold text-sm">{s.name}</div>
                        <div className="text-xs text-gray-500">{s.budget} · {s.demand} Demand</div>
                      </div>
                      <ChevronRight size={14} className="text-gray-300" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flexible-option">
              <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-primary"
                  checked={form.isFlexible} 
                  onChange={handleFlexible} 
                />
                <span className="text-sm font-medium">I'm flexible with location (suggest best areas)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="form-section mb-8">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2 border-b pb-2">
            <Calculator size={22} className="text-primary" />
            Stay Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold uppercase text-gray-500">Room type</label>
              <div className="relative">
                <Home size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  className="input pl-10"
                  value={form.roomType}
                  onChange={(e) => setForm({ ...form, roomType: e.target.value })}
                >
                  <option>Entire home/apt</option>
                  <option>Private room</option>
                  <option>Shared room</option>
                  <option>Hotel room</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold uppercase text-gray-500">Budget Level</label>
              <div className="relative">
                <Target size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  className="input pl-10"
                  value={form.budgetType}
                  onChange={(e) => setForm({ ...form, budgetType: e.target.value })}
                >
                  <option>Luxury</option>
                  <option>Mid-range</option>
                  <option>Affordable</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold uppercase text-gray-500">Reviews</label>
              <div className="relative">
                <Zap size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="input pl-10"
                  type="number"
                  value={form.numberOfReviews}
                  onChange={(e) => setForm({ ...form, numberOfReviews: e.target.value })}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold uppercase text-gray-500">Availability (days)</label>
              <div className="relative">
                <Clock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="input pl-10"
                  type="number"
                  value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn--primary btn--lg w-full py-4 text-xl font-bold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all" disabled={loading}>
          {loading ? (
            <>
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Analyzing Market Data...</span>
            </>
          ) : (
            <>
              <Calculator size={24} />
              <span>Calculate Fair Price</span>
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="card result-block animate-fade-in mt-10 p-10 bg-white border-2 border-primary/20 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-4">
            <CheckCircle size={40} className="text-primary opacity-20" />
          </div>
          <span className="bg-primary text-white text-xs font-bold uppercase px-3 py-1 rounded-full mb-4 inline-block shadow-sm">Analysis Complete</span>
          <h2 className="text-2xl font-bold mb-2">Suggested Nightly Rate</h2>
          <p className="text-6xl font-black text-primary mb-8">{formatPredictedNight(result.predictedPrice)}</p>
          
          {result.insights && (
            <div className="text-left bg-gray-50 p-6 rounded-xl mb-8 border border-gray-100">
              <h4 className="text-sm font-bold uppercase text-gray-500 mb-4 flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                AI Market Insights
              </h4>
              <ul className="space-y-3">
                {result.insights.map((insight, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-3">
                    <div className="mt-1 w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col items-center gap-3 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-6">
              <p className="muted small flex items-center gap-2">
                <TrendingUp size={14} className="text-primary" />
                Model Confidence: <strong>{(result.confidence * 100).toFixed(0)}%</strong>
              </p>
              <p className="muted small flex items-center gap-2">
                <Target size={14} className="text-primary" />
                Trend: <strong className="capitalize text-green-600">{result.marketTrend || 'stable'}</strong>
              </p>
            </div>
            {result.usedCoords && (
              <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-2">
                Processed at {result.usedCoords.latitude.toFixed(4)}, {result.usedCoords.longitude.toFixed(4)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
