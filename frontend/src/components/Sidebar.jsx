import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  User,
  PlusCircle,
  Bookmark,
  Settings,
  LogOut,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';

export default function Sidebar({ onNavigate }) {
  const { currentUser, focusComposer, logout, showToast } = useSocial();
  const navigate = useNavigate();
  const location = useLocation();

  const handleCreatePost = () => {
    if (onNavigate) onNavigate();
    if (!currentUser) {
      showToast('Sign in required', 'Please log in to create a post.', 'warning');
      navigate('/login');
      return;
    }
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(focusComposer, 140);
    } else {
      focusComposer();
    }
  };

  const handleProfileClick = () => {
    if (onNavigate) onNavigate();
    if (!currentUser) {
      showToast('Sign in required', 'Please log in to view your profile.', 'info');
      navigate('/login');
      return;
    }
    navigate('/profile');
  };

  const handleSettingsClick = () => {
    if (onNavigate) onNavigate();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    navigate('/profile');
  };

  const handleLogoutClick = async () => {
    if (onNavigate) onNavigate();
    await logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar-left" aria-label="Primary navigation">
      <div className="card sidebar-card">
        <div className="sidebar-brand-row">
          <div className="brand-logo" style={{ fontSize: '1.08rem' }}>
            <span className="brand-mark" style={{ width: 30, height: 30, borderRadius: 9 }}>
              <Sparkles size={16} />
            </span>
            <span>Socially</span>
          </div>
          <span className="badge badge-primary">Live</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            onClick={onNavigate}
            className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`}
          >
            <Home size={19} />
            <span className="sidebar-link-label">Home</span>
          </NavLink>

          <NavLink
            to="/explore"
            onClick={onNavigate}
            className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`}
          >
            <Compass size={19} />
            <span className="sidebar-link-label">Explore</span>
          </NavLink>

          <button
            type="button"
            onClick={handleProfileClick}
            className={`sidebar-link ${location.pathname === '/profile' ? 'sidebar-link--active' : ''}`}
          >
            <User size={19} />
            <span className="sidebar-link-label">My Profile</span>
          </button>

          <button
            type="button"
            className="sidebar-link"
            onClick={() => {
              if (onNavigate) onNavigate();
              showToast('Bookmarks', 'Saved posts navigation is visual-only.', 'info');
            }}
          >
            <Bookmark size={19} />
            <span className="sidebar-link-label">Saved Posts</span>
          </button>

          <button type="button" className="sidebar-link" onClick={handleSettingsClick}>
            <Settings size={19} />
            <span className="sidebar-link-label">Settings</span>
          </button>

          <div className="sidebar-divider" />

          {currentUser ? (
            <button
              type="button"
              className="sidebar-link sidebar-link--danger"
              onClick={handleLogoutClick}
            >
              <LogOut size={19} />
              <span className="sidebar-link-label">Logout</span>
            </button>
          ) : (
            <NavLink
              to="/login"
              onClick={onNavigate}
              className="sidebar-link"
            >
              <LogIn size={19} />
              <span className="sidebar-link-label">Log In</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-cta">
          <button type="button" className="btn btn-primary btn-block" onClick={handleCreatePost}>
            <PlusCircle size={18} />
            <span className="sidebar-cta-text">Create Post</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
