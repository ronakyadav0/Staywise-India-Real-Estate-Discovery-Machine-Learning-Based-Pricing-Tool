import { Link } from 'react-router-dom';
import { Heart, MapPin, Star } from 'lucide-react';
import { formatNightPrice } from '../format';

const placeholder =
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80';

export default function ListingCard({ listing }) {
  const img = listing.images?.[0] || placeholder;
  const rating = listing.averageRating || 0;
  const reviewCount = listing.numberOfReviews || 0;
  
  return (
    <Link to={`/listings/${listing._id}`} className="listing-card">
      <div className="listing-card__img-wrap">
        <img src={img} alt={listing.title} className="listing-card__img" loading="lazy" />
        
        {listing.isFeatured && (
          <span className="listing-card__badge">Featured</span>
        )}
        
        {listing.roomType === 'Entire home/apt' && (
          <span className="listing-card__badge" style={{ top: 'auto', bottom: '0.75rem', left: '0.75rem', background: 'rgba(45, 106, 79, 0.85)' }}>
            Entire place
          </span>
        )}
        
        <button 
          className="listing-card__wishlist" 
          onClick={(e) => { e.preventDefault(); }}
          aria-label="Add to wishlist"
        >
          <Heart size={16} />
        </button>
      </div>
      
      <div className="listing-card__body">
        <div className="listing-card__header">
          <div className="listing-card__loc">
            <MapPin size={12} />
            {listing.location}
          </div>
          {rating > 0 && (
            <div className="listing-card__rating">
              <Star size={12} className="listing-card__rating-star" fill="currentColor" />
              {rating.toFixed(1)}
            </div>
          )}
        </div>
        
        <h3 className="listing-card__title">{listing.title}</h3>
        
        <p className="listing-card__meta">
          {listing.roomType}
          {reviewCount > 0 && (
            <span> · {reviewCount} reviews</span>
          )}
        </p>
        
        <div className="listing-card__footer">
          <div className="listing-card__price">
            <strong>{formatNightPrice(listing.price, listing.currency)}</strong>
            <span className="listing-card__price-unit"> / night</span>
          </div>
          
          {listing.maxOccupancy && (
            <span className="muted small">
              Up to {listing.maxOccupancy} guests
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
