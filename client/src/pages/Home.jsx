import { Link } from 'react-router-dom';
import { 
  Home as HomeIcon,
  TrendingUp, 
  MapPin, 
  Shield, 
  Sparkles,
  ArrowRight,
  Star,
  Building2,
  Users,
  Calendar
} from 'lucide-react';

export default function Home() {
  return (
    <div className="hero">
      <div className="hero__bg-pattern" />
      <div className="hero__content animate-fade-in">
        <div className="hero__pill">
          <span className="hero__pill-dot" />
          India · Short-term rentals · ML-powered pricing
        </div>
        
        <h1 className="hero__title">
          Find perfect stays &amp; smart <span className="hero__title-accent">investments</span> across India
        </h1>
        
        <p className="hero__sub">
          Discover verified accommodations in ₹, get AI-powered price estimates, 
          and access investment dashboards built for hosts and property investors.
        </p>
        
        <div className="hero__cta">
          <Link to="/listings" className="btn btn--primary btn--lg">
            <HomeIcon size={18} />
            Explore stays
            <ArrowRight size={16} />
          </Link>
          <Link to="/predict" className="btn btn--outline btn--lg" style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff', background: 'rgba(255,255,255,0.1)' }}>
            <Sparkles size={18} />
            Price estimate
          </Link>
        </div>
        
        <div className="hero__stats">
          <div className="hero__stat">
            <div className="hero__stat-value">5K+</div>
            <div className="hero__stat-label">Active listings</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-value">50+</div>
            <div className="hero__stat-label">Indian cities</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-value">ML</div>
            <div className="hero__stat-label">Price prediction</div>
          </div>
        </div>
      </div>
      
      <div className="hero__features">
        <FeatureCard 
          icon={<MapPin size={20} />}
          title="Location insights"
          desc="Browse by neighborhood and discover trending areas"
        />
        <FeatureCard 
          icon={<TrendingUp size={20} />}
          title="Investment metrics"
          desc="Track ROI, occupancy rates, and revenue projections"
        />
        <FeatureCard 
          icon={<Shield size={20} />}
          title="Verified listings"
          desc="All properties vetted for quality and authenticity"
        />
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="feature-card">
      <div className="feature-card__icon">
        {icon}
      </div>
      <div className="feature-card__content">
        <div className="feature-card__title">{title}</div>
        <div className="feature-card__desc">{desc}</div>
      </div>
    </div>
  );
}
