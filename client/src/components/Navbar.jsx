import { Sprout, ShoppingBag, LayoutDashboard, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activePage, onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="brand" onClick={() => onNavigate('marketplace')}>
          <Sprout size={24} />
          <span>AgroConnect</span>
        </button>

        <nav className="nav-links">
          <button
            className={`nav-btn ${activePage === 'marketplace' ? 'active' : ''}`}
            onClick={() => onNavigate('marketplace')}
          >
            <ShoppingBag size={16} />
            Marketplace
          </button>

          {user?.role === 'farmer' && (
            <button
              className={`nav-btn ${activePage === 'farmer' ? 'active' : ''}`}
              onClick={() => onNavigate('farmer')}
            >
              <LayoutDashboard size={16} />
              Farmer Studio
            </button>
          )}

          {user?.role === 'buyer' && (
            <button
              className={`nav-btn ${activePage === 'orders' ? 'active' : ''}`}
              onClick={() => onNavigate('orders')}
            >
              <ShoppingBag size={16} />
              My Orders
            </button>
          )}

          {user ? (
            <>
              <span className="user-pill">
                <strong>{user.name}</strong>
                <span className="role-tag">{user.role}</span>
              </span>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  logout();
                  onNavigate('marketplace');
                }}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <button
              className={`btn btn-primary btn-sm`}
              onClick={() => onNavigate('auth')}
            >
              <LogIn size={15} />
              Sign In
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
