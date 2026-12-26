import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="card not-found-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
          <span className="brand-mark" style={{ width: 44, height: 44, borderRadius: 13 }}>
            <Sparkles size={22} />
          </span>
        </div>
        <div className="not-found-code">404</div>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-text">
          The page you’re looking for doesn’t exist or may have moved. Head back to the Socially
          feed to keep exploring.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            Return Home
          </Link>
          <Link to="/explore" className="btn btn-secondary">
            <Compass size={16} />
            Explore Feed
          </Link>
        </div>
      </div>
    </main>
  );
}
