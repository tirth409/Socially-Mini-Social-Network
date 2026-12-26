import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  X,
  User,
  Compass,
  Settings,
  LogOut,
  LogIn,
  UserPlus,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { getHandle } from '../utils/formatters';
import UserAvatar from './UserAvatar';

export default function Navbar() {
  const {
    currentUser,
    authLoading,
    searchQuery,
    setSearchQuery,
    setIsMobileDrawerOpen,
    logout,
    showToast,
  } = useSocial();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (location.pathname !== '/' && location.pathname !== '/explore') {
      navigate('/');
    }
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <button
            type="button"
            className="icon-btn navbar-menu-btn"
            onClick={() => setIsMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={21} />
          </button>

          <Link to="/" className="brand-logo" aria-label="Socially Home">
            <span className="brand-mark" aria-hidden="true">
              <Sparkles size={19} strokeWidth={2.2} />
            </span>
            <span className="navbar-brand-text">
              <span>Socially</span>
              <span className="navbar-brand-sub">Mini Social Network</span>
            </span>
          </Link>
        </div>

        <div className="navbar-search" role="search">
          <Search size={17} className="navbar-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="navbar-search-input"
            placeholder="Search posts, creators, or #hashtags..."
            value={searchQuery}
            onChange={handleSearchChange}
            aria-label="Search posts, creators, or hashtags"
          />
          {searchQuery && (
            <button
              type="button"
              className="navbar-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="navbar-right">
          {currentUser && (
            <button
              type="button"
              className="icon-btn"
              onClick={() =>
                showToast('Notifications', 'You are all caught up on Socially.', 'info')
              }
              aria-label="Notifications"
            >
              <Bell size={20} />
            </button>
          )}

          {authLoading ? (
            <div className="skeleton" style={{ width: 92, height: 36, borderRadius: 9999 }} />
          ) : currentUser ? (
            <div className="navbar-profile-wrap" ref={profileRef}>
              <button
                type="button"
                className="navbar-profile-btn"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                aria-label="Open profile menu"
                aria-expanded={isProfileOpen}
              >
                <UserAvatar user={currentUser} size="sm" showStatus />
                <span className="navbar-profile-name">
                  {currentUser.username.split(' ')[0]}
                </span>
                <ChevronDown size={15} color="#64748B" />
              </button>

              {isProfileOpen && (
                <div className="dropdown-menu" role="menu">
                  <div className="dropdown-header">
                    <div className="dropdown-header-name">{currentUser.username}</div>
                    <div className="dropdown-header-handle">
                      @{getHandle(currentUser.username)}
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <User size={16} />
                    My Profile
                  </Link>
                  <Link
                    to="/explore"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <Compass size={16} />
                    Explore Feed
                  </Link>
                  <button
                    type="button"
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      navigate('/profile');
                    }}
                  >
                    <Settings size={16} />
                    Edit Profile
                  </button>

                  <div className="dropdown-divider" />

                  <button
                    type="button"
                    className="dropdown-item dropdown-item--danger"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                <LogIn size={15} />
                Log In
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                <UserPlus size={15} />
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
