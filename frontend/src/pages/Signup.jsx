import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: '#E2E8F0' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', color: '#EF4444' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#F59E0B' };
  if (score === 3) return { score: 3, label: 'Good', color: '#6366F1' };
  return { score: 4, label: 'Strong', color: '#10B981' };
}

export default function Signup() {
  const { signup } = useSocial();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const validate = () => {
    const next = {};
    if (!username.trim()) {
      next.username = 'Please enter a username.';
    } else if (username.trim().length < 2) {
      next.username = 'Username must be at least 2 characters.';
    }
    if (!email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Please create a password.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      await signup({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      navigate('/');
    } catch (err) {
      setServerError(err.friendlyMessage || 'Could not create account. Please try again.');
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
            Join the Socially Community
          </div>
          <h1 className="auth-showcase-title">Create your space on Socially.</h1>
          <p className="auth-showcase-desc">
            Your posts, likes, comments, and profile are securely persisted in MongoDB Atlas with
            bcrypt password hashing and HttpOnly JWT sessions.
          </p>

          <div className="auth-preview-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              'Create text-only, photo-only, or combined posts',
              'Instant optimistic likes with real database persistence',
              'Public profiles, comments, and responsive mobile UI',
            ].map((item) => (
              <div
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: '0.88rem',
                  color: 'rgba(255,255,255,0.95)',
                }}
              >
                <CheckCircle2 size={16} color="#A5B4FC" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-showcase-footer">
          <span>3W Full Stack Internship Assignment</span>
          <span>Socially © 2026</span>
        </div>
      </section>

      {/* Right Signup Card */}
      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-card-logo">
            <Link to="/" className="brand-logo" style={{ fontSize: '1.15rem' }}>
              <span className="brand-mark" style={{ width: 32, height: 32, borderRadius: 9 }}>
                <Sparkles size={16} />
              </span>
              <span>Socially</span>
            </Link>
            <span className="badge badge-primary">Join</span>
          </div>

          <h2 className="auth-heading">Create account</h2>
          <p className="auth-subheading">Sign up to start sharing with Socially.</p>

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
              <label className="form-label" htmlFor="signup-username">
                Username
              </label>
              <div className="input-wrap">
                <User size={17} className="input-icon" aria-hidden="true" />
                <input
                  id="signup-username"
                  type="text"
                  className={`form-input ${errors.username ? 'form-input--error' : ''}`}
                  placeholder="e.g. Aarav Sharma"
                  autoComplete="name"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                    if (serverError) setServerError('');
                  }}
                />
              </div>
              {errors.username && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} /> {errors.username}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="signup-email">
                Email address
              </label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" aria-hidden="true" />
                <input
                  id="signup-email"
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
              <label className="form-label" htmlFor="signup-password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" aria-hidden="true" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input form-input--pw ${errors.password ? 'form-input--error' : ''}`}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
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
              {password && (
                <div className="pw-strength" aria-live="polite">
                  <div className="pw-strength-bars">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className="pw-strength-bar"
                        style={{
                          backgroundColor: level <= strength.score ? strength.color : '#E2E8F0',
                        }}
                      />
                    ))}
                  </div>
                  <span className="pw-strength-label" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
              {errors.password && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} /> {errors.password}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="signup-confirm">
                Confirm password
              </label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" aria-hidden="true" />
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className={`form-input form-input--pw ${
                    errors.confirmPassword ? 'form-input--error' : ''
                  }`}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword)
                      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="form-error" role="alert">
                  <AlertCircle size={13} /> {errors.confirmPassword}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              style={{ marginTop: 6 }}
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Log in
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
