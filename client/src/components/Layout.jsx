import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Sparkles, 
  Heart, 
  LayoutDashboard, 
  Map, 
  LogOut, 
  Calendar, 
  User,
  Building2,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'nav-link--active' : ''}`;

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header__container">
          <Link to="/" className="logo">
            <div className="logo-mark">
              <Building2 size={20} />
            </div>
            <span>Staywise <span className="logo-in">India</span></span>
          </Link>
          
          <nav className="nav">
            <NavLink to="/listings" className={linkClass}>
              <Search size={18} />
              <span>Explore</span>
            </NavLink>
            <NavLink to="/predict" className={linkClass}>
              <Sparkles size={18} />
              <span>Price AI</span>
            </NavLink>
            <NavLink to="/recommend" className={linkClass}>
              <Heart size={18} />
              <span>For you</span>
            </NavLink>
            <NavLink to="/dashboard" className={linkClass}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/map" className={linkClass}>
              <Map size={18} />
              <span>Map</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                <ShieldCheck size={18} />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>

          <div className="header-actions">
            {user ? (
              <>
                <NavLink to="/my-bookings" className={linkClass}>
                  <Calendar size={18} />
                  <span>My Bookings</span>
                </NavLink>
                
                <div className="user-menu">
                  <div className="user-avatar">
                    <User size={18} />
                  </div>
                  <span className="small font-semibold">{user.name?.split(' ')[0] || user.email.split('@')[0]}</span>
                  <ChevronDown size={14} className="muted" />
                </div>

                <button 
                  type="button" 
                  className="btn btn--ghost btn--sm" 
                  onClick={logout}
                  title="Log out"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" className="btn btn--ghost btn--sm">
                  Log in
                </Link>
                <Link to="/register" className="btn btn--primary btn--sm">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main animate-fade-in">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer__container">
          <div className="flex justify-between items-start mb-8 text-left">
            <div style={{ maxWidth: '320px' }}>
              <Link to="/" className="logo mb-4" style={{ display: 'flex' }}>
                <div className="logo-mark" style={{ width: '32px', height: '32px' }}>
                  <Building2 size={18} />
                </div>
                <span>Staywise <span className="logo-in">India</span></span>
              </Link>
              <p className="muted small" style={{ lineHeight: 1.6 }}>
                The smart platform for discovering authentic stays and professional investment insights in the Indian short-term rental market.
              </p>
            </div>
            <div className="flex gap-12">
              <div className="flex flex-col gap-3">
                <span className="font-bold small uppercase tracking-wider text-text">Product</span>
                <Link to="/listings" className="muted small">Explore Stays</Link>
                <Link to="/predict" className="muted small">Price AI</Link>
                <Link to="/recommend" className="muted small">For you</Link>
              </div>
              <div className="flex flex-col gap-3">
                <span className="font-bold small uppercase tracking-wider text-text">Company</span>
                <Link to="#" className="muted small">About Us</Link>
                <Link to="#" className="muted small">Careers</Link>
                <Link to="#" className="muted small">Privacy Policy</Link>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center pt-8" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="muted small">
              &copy; {new Date().getFullYear()} Staywise India. Demo analytics, not financial advice.
            </p>
            <div className="flex gap-4 muted small">
              <span>₹ INR</span>
              <span>English (IN)</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
