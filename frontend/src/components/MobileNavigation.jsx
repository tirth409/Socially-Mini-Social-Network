import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Plus,
  User,
  LogOut,
  LogIn,
  X,
  Sparkles,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';

export default function MobileNavigation() {
  const {
    currentUser,
    isMobileDrawerOpen,
    setIsMobileDrawerOpen,
    focusComposer,
    logout,
    showToast,
  } = useSocial();
  const navigate = useNavigate();
  const location = useLocation();

  const closeDrawer = () => setIsMobileDrawerOpen(false);

  const handleCreate = () => {
    closeDrawer();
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

  return (
    <>
      {isMobileDrawerOpen && (
        <>
          <div className="drawer-backdrop" onClick={closeDrawer} aria-hidden="true" />
          <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile menu">
            <div className="mobile-drawer-header">
              <div className="brand-logo" style={{ fontSize: '1.12rem' }}>
                <span className="brand-mark" style={{ width: 32, height: 32, borderRadius: 9 }}>
                  <Sparkles size={17} />
                </span>
                <span>Socially</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="sidebar-nav">
              <NavLink
                to="/"
                end
                onClick={closeDrawer}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                }
              >
                <Home size={19} />
                <span>Home</span>
              </NavLink>
              <NavLink
                to="/explore"
                onClick={closeDrawer}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                }
              >
                <Compass size={19} />
                <span>Explore</span>
              </NavLink>
              {currentUser && (
                <NavLink
                  to="/profile"
                  onClick={closeDrawer}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                  }
                >
                  <User size={19} />
                  <span>My Profile</span>
                </NavLink>
              )}

              <div className="sidebar-divider" />

              {currentUser ? (
                <button
                  type="button"
                  className="sidebar-link sidebar-link--danger"
                  onClick={async () => {
                    closeDrawer();
                    await logout();
                    navigate('/login');
                  }}
                >
                  <LogOut size={19} />
                  <span>Logout</span>
                </button>
              ) : (
                <NavLink to="/login" onClick={closeDrawer} className="sidebar-link">
                  <LogIn size={19} />
                  <span>Log In</span>
                </NavLink>
              )}
            </nav>

            <div className="sidebar-footer-note" style={{ marginTop: 'auto' }}>
              <strong>MERN Stack</strong>
              Live MongoDB Atlas persistence with secure HttpOnly JWT authentication.
            </div>
          </div>
        </>
      )}

      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `mobile-bottom-link ${isActive ? 'mobile-bottom-link--active' : ''}`
          }
        >
          <Home size={20} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `mobile-bottom-link ${isActive ? 'mobile-bottom-link--active' : ''}`
          }
        >
          <Compass size={20} />
          <span>Explore</span>
        </NavLink>

        <button
          type="button"
          className="mobile-bottom-create"
          onClick={handleCreate}
          aria-label="Create new post"
        >
          <Plus size={22} strokeWidth={2.5} />
        </button>

        {currentUser ? (
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `mobile-bottom-link ${isActive ? 'mobile-bottom-link--active' : ''}`
            }
          >
            <User size={20} />
            <span>Profile</span>
          </NavLink>
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) =>
              `mobile-bottom-link ${isActive ? 'mobile-bottom-link--active' : ''}`
            }
          >
            <LogIn size={20} />
            <span>Login</span>
          </NavLink>
        )}
      </nav>
    </>
  );
}
