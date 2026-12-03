import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatNightPrice } from '../format';
import { 
  Calendar, 
  MapPin, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trash2, 
  Building2, 
  Users, 
  Bed,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  async function refresh() {
    try {
      setLoading(true);
      const data = await api.myBookings();
      setBookings(data);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCancel(id) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.updateBookingStatus(id, 'cancelled');
      await refresh();
    } catch (e) {
      alert(e.message);
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle size={16} className="text-green-500" />;
      case 'cancelled': return <XCircle size={16} className="text-red-500" />;
      case 'pending': return <Clock size={16} className="text-yellow-500" />;
      default: return <Clock size={16} />;
    }
  };

  if (loading) return (
    <div className="page flex flex-col items-center justify-center py-20">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="muted">Loading your bookings...</p>
    </div>
  );

  if (err) return (
    <div className="page">
      <div className="error-banner flex items-center gap-2">
        <AlertCircle size={20} />
        <span>{err}</span>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="flex justify-between items-center mb-8">
        <h1>My Bookings</h1>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-bold">
          {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="card empty-state text-center py-20">
          <div className="flex justify-center mb-4">
            <div className="p-6 bg-gray-100 rounded-full">
              <Building2 size={64} className="text-gray-300" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">No bookings found</h2>
          <p className="muted">You haven't made any bookings yet. Start exploring amazing stays across India!</p>
          <button className="btn btn--primary mt-6" onClick={() => window.location.href = '/listings'}>
            Browse Listings
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((b) => (
            <div key={b._id} className="card booking-item overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold leading-tight mb-1">{b.listing?.title || 'Unknown Property'}</h3>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <MapPin size={12} />
                      <span>{b.listing?.location || 'N/A'}</span>
                    </div>
                  </div>
                  <div className={`status-pill status-pill--${b.status} flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded-full`}>
                    {getStatusIcon(b.status)}
                    <span>{b.status}</span>
                  </div>
                </div>

                <div className="space-y-3 py-4 border-y border-gray-50">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Bed size={16} />
                      <span>Rooms</span>
                    </div>
                    <span className="font-bold">{b.numberOfRooms || 1} {b.selectedRoomNumbers?.length > 0 && `(№ ${b.selectedRoomNumbers.join(', ')})`}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users size={16} />
                      <span>Guests</span>
                    </div>
                    <span className="font-bold">{b.numberOfPeople} People</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar size={16} />
                      <span>Dates</span>
                    </div>
                    <span className="font-bold">{new Date(b.checkIn).toLocaleDateString('en-IN')} - {new Date(b.checkOut).toLocaleDateString('en-IN')}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm pt-2">
                    <div className="flex items-center gap-2 text-gray-600">
                      <CreditCard size={16} />
                      <span>Total Paid</span>
                    </div>
                    <span className="text-lg font-black text-primary">{formatNightPrice(b.totalPrice)}</span>
                  </div>
                </div>

                {b.status !== 'cancelled' && (
                  <button 
                    className="btn btn--danger w-full mt-4 flex items-center justify-center gap-2 py-2" 
                    onClick={() => handleCancel(b._id)}
                  >
                    <Trash2 size={16} />
                    <span>Cancel Booking</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
