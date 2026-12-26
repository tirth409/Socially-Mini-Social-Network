import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, X, Compass } from 'lucide-react';
import { getHandle } from '../utils/formatters';
import UserAvatar from './UserAvatar';

export default function ExploreGrid({ items }) {
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    if (!selectedItem) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedItem]);

  if (!items.length) {
    return (
      <div className="card feed-empty">
        <div className="feed-empty-icon">
          <Compass size={24} />
        </div>
        <h3>No photo posts yet</h3>
        <p>Publish an image post from the Home feed to see it showcased in Explore.</p>
      </div>
    );
  }

  return (
    <>
      <div className="explore-grid">
        {items.map((item) => (
          <button
            key={item.id || item._id}
            type="button"
            className="explore-tile"
            onClick={() => setSelectedItem(item)}
            aria-label={`Open photo by ${item.username}`}
          >
            <img src={item.image} alt={item.text || `Photo by ${item.username}`} loading="lazy" />
            <div className="explore-tile-overlay">
              <span className="explore-tile-tag">{item.tags?.[0] || 'Community'}</span>
              <div>
                <div className="explore-tile-stats">
                  <span className="explore-tile-stat">
                    <Heart size={16} fill="currentColor" />
                    {item.likesCount ?? item.likes?.length ?? 0}
                  </span>
                  <span className="explore-tile-stat">
                    <MessageCircle size={16} fill="currentColor" />
                    {item.commentsCount ?? item.comments?.length ?? 0}
                  </span>
                </div>
                {item.text && <p className="explore-tile-caption">{item.text}</p>}
              </div>
            </div>
          </button>
        ))}
      </div>

      {selectedItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Post by ${selectedItem.username}`}
          onClick={() => setSelectedItem(null)}
        >
          <div className="modal-card lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-media">
              <img
                src={selectedItem.image}
                alt={selectedItem.text || `Photo by ${selectedItem.username}`}
              />
            </div>
            <div className="lightbox-details">
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 16,
                  }}
                >
                  <Link
                    to={`/profile/${selectedItem.userId}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    onClick={() => setSelectedItem(null)}
                  >
                    <UserAvatar
                      user={{
                        id: selectedItem.userId,
                        username: selectedItem.username,
                        avatar: selectedItem.userAvatar,
                      }}
                      size="sm"
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                        {selectedItem.username}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                        @{getHandle(selectedItem.username)}
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Close preview"
                  >
                    <X size={18} />
                  </button>
                </div>

                {selectedItem.tags?.[0] && (
                  <span className="badge badge-primary" style={{ marginBottom: 10 }}>
                    {selectedItem.tags[0]}
                  </span>
                )}
                <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.55 }}>
                  {selectedItem.text || 'Shared photo on Socially.'}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 14,
                  borderTop: '1px solid var(--color-border)',
                }}
              >
                <div style={{ display: 'flex', gap: 14, fontSize: '0.86rem', fontWeight: 600 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#e11d48' }}>
                    <Heart size={16} fill="currentColor" />{' '}
                    {selectedItem.likesCount ?? selectedItem.likes?.length ?? 0}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#475569' }}>
                    <MessageCircle size={16} />{' '}
                    {selectedItem.commentsCount ?? selectedItem.comments?.length ?? 0}
                  </span>
                </div>
                <Link
                  to={`/profile/${selectedItem.userId}`}
                  className="btn btn-soft btn-sm"
                  onClick={() => setSelectedItem(null)}
                >
                  View Profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
