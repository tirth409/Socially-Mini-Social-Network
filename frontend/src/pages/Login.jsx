import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  Heart,
  MessageCircle,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';

export default function Login() {
  const { login, showToast } = useSocial();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/');
    } catch (err) {
      setServerError(err.friendlyMessage || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Brand Showcase */}
      <section className="auth-showcase" aria-hidden="true">
        <div className="brand-logo auth-showcase-brand">
          <span className="brand-mark">
            <Sparkles size={19} />
          </span>
          <span>Socially</span>
        </div>

        <div className="auth-showcase-content">
          <div className="auth-showcase-badge">
            <Sparkles size={14} />
            Mini Social Network • 3W Assignment
          </div>
          <h1 className="auth-showcase-title">Share calm moments, connect authentically.</h1>
          <p className="auth-showcase-desc">
            A modern full-stack social feed powered by React, Express, MongoDB Atlas, JWT HttpOnly
            cookies, and Cloudinary image uploads.
          </p>

          <div className="auth-preview-card">
            <div className="auth-preview-head">
              <div
                className="avatar avatar--sm"
                style={{ background: 'linear-gradient(135deg, #0EA5E9, #6366F1)' }}
              >
                SC
              </div>
              <div>
                <div className="auth-preview-name">Socially Community</div>
                <div className="auth-preview-meta">MongoDB Atlas • Live Feed</div>
              </div>
            </div>
            <p className="auth-preview-text">
              “Post thoughts, upload high-res photography, and engage with creators in real time.”
            </p>
            <div className="auth-preview-stats">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Heart size={13} fill="currentColor" /> Likes &amp; Unlikes
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MessageCircle size={13} /> Comments
              </span>
            </div>
          </div>
        </div>

        <div className="auth-showcase-footer">
          <span>Full-Stack MERN Application</span>
          <span>Socially © 2026</span>
        </div>
      </section>

      {/* Right Login Card */}
      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-card-logo">
            <Link to="/" className="brand-logo" style={{ fontSize: '1.15rem' }}>
              <span className="brand-mark" style={{ width: 32, height: 32, borderRadius: 9 }}>
                <Sparkles size={16} />
              </span>
              <span>Socially</span>
            </Link>
            <span className="badge badge-primary">Sign In</span>
          </div>

          <h2 className="auth-heading">Welcome back</h2>
          <p className="auth-subheading">Sign in to continue to the Socially feed.</p>

          {serverError && (
            <div
              className="auth-demo-note"
              style={{
                background: 'var(--color-danger-bg)',
                borderColor: 'var(--color-danger-border)',
                color: '#b91c1c',
              }}
              role="alert"
            >
              <AlertCircle size={16} />
              <span>{serverError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">
                Email address
              </label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    if (serverError) setServerError('');
                  }}
                />
              </div>
              {errors.email && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} /> {errors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input form-input--pw ${errors.password ? 'form-input--error' : ''}`}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    if (serverError) setServerError('');
                  }}
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} /> {errors.password}
                </span>
              )}
            </div>

            <div className="auth-options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="auth-link"
                onClick={() =>
                  showToast(
                    'Password recovery',
                    'Contact the workspace admin if you forgot your password.',
                    'info'
                  )
                }
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              style={{ marginTop: 6 }}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Log In to Socially'}
            </button>
          </form>

          <p className="auth-switch">
            Don’t have an account?{' '}
            <Link to="/signup" className="auth-link">
              Create account
            </Link>
          </p>

          <div style={{ textAlign: 'center' }}>
            <Link to="/" className="auth-back-home">
              <ArrowLeft size={14} />
              Back to social feed
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
