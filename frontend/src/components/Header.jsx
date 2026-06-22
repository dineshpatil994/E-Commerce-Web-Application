import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, LayoutDashboard, Sun, Moon, Search, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { userInfo, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState('');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/?search=${keyword.trim()}`);
    } else {
      navigate('/');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="nav-logo">
          <ShoppingBag size={28} />
          <span>AURA STORE</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="nav-search">
          <input
            type="text"
            placeholder="Search products..."
            className="search-input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" style={{ display: 'none' }} />
          <Search className="search-icon" />
        </form>

        {/* Navigation Items */}
        <div className="nav-links">
          {/* Theme Toggle */}
          <button className="nav-item" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Cart Link */}
          <Link to="/cart" className="nav-item cart-badge-container">
            <ShoppingCart size={20} />
            <span>Cart</span>
            {cartItems.length > 0 && (
              <span className="cart-badge">
                {cartItems.reduce((acc, item) => acc + item.qty, 0)}
              </span>
            )}
          </Link>

          {/* User Section */}
          {userInfo ? (
            <div className="nav-dropdown">
              <span className="nav-item dropdown-toggle">
                <User size={20} />
                <span>{userInfo.name}</span>
              </span>
              <div className="dropdown-menu">
                <Link to="/profile" className="dropdown-item">
                  My Profile
                </Link>
                <div onClick={logout} className="dropdown-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <LogOut size={16} />
                  <span>Logout</span>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/login" className="nav-item">
              <User size={20} />
              <span>Sign In</span>
            </Link>
          )}

          {/* Admin Dashboard Trigger */}
          {userInfo && userInfo.isAdmin && (
            <div className="nav-dropdown">
              <span className="nav-item dropdown-toggle" style={{ color: 'var(--accent)' }}>
                <LayoutDashboard size={20} />
                <span>Admin</span>
              </span>
              <div className="dropdown-menu">
                <Link to="/admin/dashboard" className="dropdown-item">
                  Dashboard
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;
