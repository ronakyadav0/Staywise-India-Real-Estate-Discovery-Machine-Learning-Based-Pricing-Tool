import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { formatNightPrice } from '../format';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, 
  Users, 
  Check, 
  Info, 
  CreditCard, 
  Calendar, 
  Wifi, 
  Wind, 
  Tv, 
  Coffee, 
  Car, 
  ShieldCheck, 
  Star, 
  Trash2, 
  Edit, 
  MessageSquare, 
  Award, 
  Navigation, 
  TrainFront, 
  Store,
  ChevronRight,
  Clock,
  Sparkles,
  User,
  Share2,
  Heart,
  ArrowLeft,
  Loader2,
  DoorOpen
} from 'lucide-react';

const placeholder =
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80';

export default function ListingDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, isAdmin } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookingForm, setBookingForm] = useState({ 
    numberOfPeople: 1, 
    numberOfRooms: 1, 
    checkIn: '', 
    checkOut: '',
    selectedRooms: [] 
  });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [err, setErr] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.listing(id);
        setListing(data);
        const revs = await api.reviews(id);
        setReviews(revs);
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, [id]);

  const toggleRoom = (roomNum) => {
    setBookingForm(prev => {
      const isSelected = prev.selectedRooms.includes(roomNum);
      const rooms = Number(prev.numberOfRooms);
      
      if (isSelected) {
        return { ...prev, selectedRooms: prev.selectedRooms.filter(r => r !== roomNum) };
      } else {
        if (prev.selectedRooms.length < rooms) {
          return { ...prev, selectedRooms: [...prev.selectedRooms, roomNum] };
        } else {
          // If already at max rooms, replace the first one
          return { ...prev, selectedRooms: [...prev.selectedRooms.slice(1), roomNum] };
        }
      }
    });
  };

  async function handleBooking(e) {
    e.preventDefault();
    if (!user) return nav('/login');

    if (bookingForm.selectedRooms.length !== Number(bookingForm.numberOfRooms)) {
      return setBookingMsg(`Please select exactly ${bookingForm.numberOfRooms} room(s).`);
    }
    
    try {
      setBookingLoading(true);
      setBookingMsg('Initializing payment...');
      
      const { order, bookingId } = await api.createPaymentOrder({ 
        listingId: id, 
        ...bookingForm,
        selectedRoomNumbers: bookingForm.selectedRooms 
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_SeS71GH5d56o1R',
        amount: order.amount,
        currency: order.currency,
        name: "Staywise India",
        description: `Booking for ${listing.title}`,
        order_id: order.id,
        handler: async function (response) {
          try {
            setBookingMsg('Verifying payment...');
            await api.verifyPayment({
              ...response,
              bookingId
            });
            setBookingMsg('Payment successful! Redirecting...');
            setTimeout(() => nav('/my-bookings'), 2000);
          } catch (err) {
            setBookingMsg('Verification failed: ' + err.message);
            setBookingLoading(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#e63946",
        },
        modal: {
          ondismiss: function() {
            setBookingMsg('Payment cancelled.');
            setBookingLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        setBookingMsg(`Payment Failed: ${response.error.description}`);
        setBookingLoading(false);
      });
      rzp.open();

    } catch (e) {
      setBookingMsg('Error: ' + e.message);
      setBookingLoading(false);
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    if (!user) return nav('/login');
    try {
      await api.createReview({ listingId: id, ...reviewForm });
      const revs = await api.reviews(id);
      setReviews(revs);
      setReviewForm({ rating: 5, comment: '' });
    } catch (e) {
      alert(e.message);
    }
  }

  const hostId =
    listing?.host && typeof listing.host === 'object'
      ? String(listing.host._id)
      : listing?.host
        ? String(listing.host)
        : null;
  const canEdit = user && (isAdmin || !hostId || hostId === String(user.id));

  async function handleDelete() {
    if (!confirm('Delete this listing?')) return;
    try {
      await api.deleteListing(id);
      nav('/listings');
    } catch (e) {
      alert(e.message);
    }
  }

  if (err) return (
    <div className="page">
      <div className="alert alert--error">{err}</div>
    </div>
  );
  
  if (!listing) return (
    <div className="page">
      <div className="spinner" style={{ margin: '4rem auto' }} />
    </div>
  );

  const imgs = listing.images?.length ? listing.images : [placeholder];

  const renderAmenityIcon = (amenity) => {
    const a = amenity.toLowerCase();
    if (a.includes('wifi')) return <Wifi size={18} />;
    if (a.includes('ac') || a.includes('air conditioning')) return <Wind size={18} />;
    if (a.includes('tv')) return <Tv size={18} />;
    if (a.includes('kitchen') || a.includes('coffee')) return <Coffee size={18} />;
    if (a.includes('parking')) return <Car size={18} />;
    return <Check size={18} />;
  };

  return (
    <div className="page animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={() => nav(-1)} className="btn btn--ghost btn--sm">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex gap-2">
          <button className="btn btn--ghost btn--sm"><Share2 size={16} /> Share</button>
          <button className="btn btn--ghost btn--sm"><Heart size={16} /> Save</button>
          {canEdit && (
            <>
              <Link to={`/listings/${id}/edit`} className="btn btn--ghost btn--sm">
                <Edit size={16} /> Edit
              </Link>
              <button onClick={handleDelete} className="btn btn--danger btn--sm">
                <Trash2 size={16} /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
        {listing.title}
      </h1>
      
      <div className="flex items-center gap-4 muted small mb-6">
        <div className="flex items-center gap-1 font-semibold text-text">
          <Star size={16} fill="currentColor" className="text-accent" />
          <span>{(listing.averageRating || 0).toFixed(1)}</span>
        </div>
        <span>·</span>
        <button className="font-semibold underline text-text">{reviews.length} reviews</button>
        <span>·</span>
        <div className="flex items-center gap-1">
          <MapPin size={16} />
          <span className="underline">{listing.location}, {listing.neighbourhoodGroup}</span>
        </div>
      </div>

      <div className={`detail__gallery count-${Math.min(imgs.length, 3)}`}>
        {imgs.slice(0, 3).map((src, i) => (
          <img key={i} src={src} alt="" className={`detail__img detail__img--${i}`} />
        ))}
      </div>

      <div className="detail__layout">
        <div className="detail__content">
          <div className="detail__section" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '2rem' }}>
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
              <div>
                <h2 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: '0.25rem', lineHeight: 1.3 }}>
                  {listing.roomType} hosted by {listing.host?.name || 'Staywise Host'}
                </h2>
                <div className="muted small">
                  {listing.maxOccupancy} guests · {listing.roomCategory === 'combined' ? 'Entire house' : 'Private room'} · {listing.isShared ? 'Shared bath' : 'Private bath'}
                </div>
              </div>
              <div className="user-avatar" style={{ width: '48px', height: '48px', fontSize: '1.125rem', flexShrink: 0 }}>
                <User size={24} />
              </div>
            </div>
          </div>

          <div className="detail__section">
            <div className="flex flex-col md:flex-row gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-accent-light text-accent flex-shrink-0">
                  <Award size={20} />
                </div>
                <div>
                  <div className="font-bold">Top Rated</div>
                  <div className="muted small">One of the most loved homes in {listing.location}</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-success-light text-success flex-shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <div className="font-bold">Verified Listing</div>
                  <div className="muted small">Property checked for quality and accuracy</div>
                </div>
              </div>
            </div>

            <div className="detail__desc">
              <h3 className="detail__section-title">About this space</h3>
              <p style={{ whiteSpace: 'pre-line' }}>{listing.description || 'Welcome to this beautiful stay in India. Enjoy a comfortable and authentic experience.'}</p>
            </div>
          </div>

          <div className="detail__section" style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            <h3 className="detail__section-title">What this place offers</h3>
            <div className="detail__amenities">
              {listing.amenities?.map((a, i) => (
                <div key={i} className="detail__amenity">
                  {renderAmenityIcon(a)}
                  <span>{a}</span>
                </div>
              )) || <p className="muted">Standard amenities included</p>}
            </div>
          </div>

          {listing.roomNumbers?.length > 0 && (
            <div className="detail__section" style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
              <h3 className="detail__section-title">Select your room(s)</h3>
              <p className="muted small mb-4">Pick {bookingForm.numberOfRooms} room{bookingForm.numberOfRooms > 1 ? 's' : ''} from the available list below:</p>
              <div className="flex flex-wrap gap-3">
                {listing.roomNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => toggleRoom(num)}
                    className={`btn ${bookingForm.selectedRooms.includes(num) ? 'btn--primary' : 'btn--ghost'}`}
                    style={{ minWidth: '70px', height: '40px', borderRadius: '10px', fontSize: '0.8125rem' }}
                  >
                    <DoorOpen size={14} />
                    <span>Room {num}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="detail__section" style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            <h3 className="detail__section-title">Location insights</h3>
            <div className="card" style={{ background: 'var(--bg-secondary)', border: 'none' }}>
              <ul className="space-y-4" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li className="flex gap-3">
                  <Navigation size={20} className="text-primary" /> 
                  <div>
                    <div className="font-bold">Neighborhood</div>
                    <div className="muted small">Located in {listing.location}, a vibrant part of {listing.neighbourhoodGroup}</div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <TrainFront size={20} className="text-primary" /> 
                  <div>
                    <div className="font-bold">Connectivity</div>
                    <div className="muted small">Well connected to public transport and major city hubs</div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Store size={20} className="text-primary" /> 
                  <div>
                    <div className="font-bold">Local Perks</div>
                    <div className="muted small">Minutes away from top-rated restaurants and local markets</div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="detail__section" style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
            <div className="flex items-center gap-2 mb-6">
              <Star size={20} fill="currentColor" className="text-accent" />
              <h3 style={{ fontSize: '1.375rem', fontWeight: 700, margin: 0 }}>
                {(listing.averageRating || 0).toFixed(1)} · {reviews.length} reviews
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              {reviews.map((r) => (
                <div key={r._id}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="user-avatar" style={{ width: '40px', height: '40px' }}>
                      {r.user?.name?.[0] || 'U'}
                    </div>
                    <div>
                      <div className="font-bold">{r.user?.name || 'Guest'}</div>
                      <div className="muted small">{new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} fill={i < r.rating ? 'currentColor' : 'none'} className={i < r.rating ? 'text-accent' : 'text-border'} />
                    ))}
                  </div>
                  <p className="small" style={{ lineHeight: 1.6 }}>{r.comment}</p>
                </div>
              ))}
            </div>

            {user && (
              <div className="card mt-8" style={{ background: 'var(--bg-tertiary)', border: 'none' }}>
                <h4 className="font-bold mb-4">Leave a review</h4>
                <form onSubmit={handleReview} className="form">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="small font-medium">Rating:</span>
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button 
                        key={num} 
                        type="button" 
                        onClick={() => setReviewForm({...reviewForm, rating: num})}
                        className="btn-geo"
                        style={{ color: num <= reviewForm.rating ? 'var(--accent)' : 'var(--muted)' }}
                      >
                        <Star size={20} fill={num <= reviewForm.rating ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <textarea 
                    className="input textarea" 
                    placeholder="Share your experience..."
                    value={reviewForm.comment}
                    onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
                    required
                  />
                  <button type="submit" className="btn btn--primary btn--sm" style={{ alignSelf: 'flex-start' }}>
                    Post Review
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        <div className="detail__sidebar">
          <div className="detail__booking-card">
            <div className="flex justify-between items-end mb-6">
              <div style={{ fontSize: '1.375rem', fontWeight: 800 }}>
                {formatNightPrice(listing.price, listing.currency)}
                <span className="muted" style={{ fontSize: '1rem', fontWeight: 400 }}> / night</span>
              </div>
            </div>

            <form onSubmit={handleBooking} className="form">
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                <div className="grid grid-cols-1 md:grid-cols-2" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div style={{ padding: '0.75rem' }} className="border-b md:border-b-0 md:border-r">
                    <label className="text-xs font-bold uppercase" style={{ marginBottom: '0.25rem' }}>Check-in</label>
                    <input 
                      type="date" 
                      required 
                      className="input" 
                      style={{ border: 'none', padding: 0, fontSize: '0.875rem' }}
                      value={bookingForm.checkIn}
                      onChange={e => setBookingForm({...bookingForm, checkIn: e.target.value})}
                    />
                  </div>
                  <div style={{ padding: '0.75rem' }}>
                    <label className="text-xs font-bold uppercase" style={{ marginBottom: '0.25rem' }}>Checkout</label>
                    <input 
                      type="date" 
                      required 
                      className="input" 
                      style={{ border: 'none', padding: 0, fontSize: '0.875rem' }}
                      value={bookingForm.checkOut}
                      onChange={e => setBookingForm({...bookingForm, checkOut: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div style={{ padding: '0.75rem' }} className="border-b md:border-b-0 md:border-r">
                    <label className="text-xs font-bold uppercase" style={{ marginBottom: '0.25rem' }}>Guests</label>
                    <select 
                      className="input select" 
                      style={{ border: 'none', padding: 0, fontSize: '0.875rem' }}
                      value={bookingForm.numberOfPeople}
                      onChange={e => setBookingForm({...bookingForm, numberOfPeople: e.target.value})}
                    >
                      {[...Array(listing.maxOccupancy || 1)].map((_, i) => (
                        <option key={i} value={i + 1}>{i + 1} guest{i > 0 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ padding: '0.75rem' }}>
                    <label className="text-xs font-bold uppercase" style={{ marginBottom: '0.25rem' }}>Rooms</label>
                    <select 
                      className="input select" 
                      style={{ border: 'none', padding: 0, fontSize: '0.875rem' }}
                      value={bookingForm.numberOfRooms}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setBookingForm({...bookingForm, numberOfRooms: val, selectedRooms: bookingForm.selectedRooms.slice(0, val)});
                      }}
                    >
                      {[...Array(listing.roomNumbers?.length || 1)].map((_, i) => (
                        <option key={i} value={i + 1}>{i + 1} room{i > 0 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {bookingMsg && (
                <div className={`alert ${bookingMsg.includes('success') ? 'alert--success' : 'alert--info'}`} style={{ marginTop: '1rem', marginBottom: 0 }}>
                  {bookingMsg}
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn--primary btn--lg w-full" 
                style={{ marginTop: '1.5rem' }}
                disabled={bookingLoading}
              >
                {bookingLoading ? <Loader2 className="animate-spin" /> : 'Reserve Now'}
              </button>
              
              <p className="text-center muted small mt-4">You won't be charged yet</p>
              
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                <div className="flex justify-between mb-2">
                  <span className="underline">{formatNightPrice(listing.price)} x {bookingForm.numberOfRooms} room{bookingForm.numberOfRooms > 1 ? 's' : ''}</span>
                  <span>{formatNightPrice(listing.price * bookingForm.numberOfRooms)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="underline">Staywise service fee</span>
                  <span>₹0</span>
                </div>
                <div className="flex justify-between mt-4 font-bold" style={{ fontSize: '1.125rem' }}>
                  <span>Total</span>
                  <span>{formatNightPrice(listing.price * bookingForm.numberOfRooms)}</span>
                </div>
              </div>
            </form>
          </div>

          <div className="card mt-6" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ color: 'var(--accent)' }}><Sparkles size={24} /></div>
            <div className="small">
              <strong>Price Prediction:</strong> This is a great price for {listing.location}. 
              Similar stays are 15% more expensive.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
