import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, X } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import UserAvatar from './UserAvatar';

export default function PostActions({
  post,
  commentsOpen,
  onToggleComments,
  onLikeToggle,
}) {
  const { toggleLike, showToast } = useSocial();
  const [animatingLike, setAnimatingLike] = useState(false);
  const [showLikersModal, setShowLikersModal] = useState(false);
  const navigate = useNavigate();

  const postId = post.id || post._id;
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const likesCount = post.likesCount ?? likes.length;
  const commentsCount = post.commentsCount ?? (post.comments?.length || 0);
  const isLiked = Boolean(post.isLikedByMe);

  const handleLikeClick = async () => {
    if (!isLiked) {
      setAnimatingLike(true);
      window.setTimeout(() => setAnimatingLike(false), 380);
    }
    const handler = onLikeToggle || toggleLike;
    const result = await handler(postId);
    if (result?.requiresAuth) {
      navigate('/login');
    }
  };

  const handleShareClick = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(`${window.location.origin}/profile/${post.userId}`).catch(() => {});
    }
    showToast('Link copied', 'Author profile link copied to clipboard.', 'info');
  };

  const likesLabel =
    likesCount === 0
      ? 'Be the first to like this'
      : likesCount === 1
      ? `Liked by ${likes[0]?.username || '1 member'}`
      : `Liked by ${likes[0]?.username || '1 member'} and ${likesCount - 1} ${
          likesCount - 1 === 1 ? 'other' : 'others'
        }`;

  return (
    <>
      <div className="post-stats">
        <div className="post-stats-left">
          <span className="post-like-stack" aria-hidden="true">
            <Heart size={11} fill="currentColor" />
          </span>
          {likesCount > 0 ? (
            <button
              type="button"
              className="post-stat-btn"
              onClick={() => setShowLikersModal(true)}
              title="See who liked this post"
            >
              <strong>{likesCount}</strong> — {likesLabel}
            </button>
          ) : (
            <span>0 likes</span>
          )}
        </div>

        <div className="post-stats-right">
          <button type="button" className="post-stat-btn" onClick={onToggleComments}>
            {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
          </button>
        </div>
      </div>

      <div className="post-actions">
        <div className="post-actions-group">
          <button
            type="button"
            className={`post-action-btn ${isLiked ? 'post-action-btn--liked' : ''}`}
            onClick={handleLikeClick}
            aria-pressed={isLiked}
          >
            <Heart
              size={18}
              fill={isLiked ? 'currentColor' : 'none'}
              className={animatingLike ? 'animate-heart' : ''}
            />
            <span>{isLiked ? 'Liked' : 'Like'}</span>
          </button>

          <button
            type="button"
            className={`post-action-btn ${commentsOpen ? 'post-action-btn--active' : ''}`}
            onClick={onToggleComments}
            aria-expanded={commentsOpen}
          >
            <MessageCircle size={18} />
            <span>Comment</span>
          </button>

          <button type="button" className="post-action-btn" onClick={handleShareClick}>
            <Share2 size={17} />
            <span>Share</span>
          </button>
        </div>
      </div>

      {showLikersModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="People who liked this post"
          onClick={() => setShowLikersModal(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <h2 className="modal-title" style={{ marginBottom: 0 }}>
                Likes ({likesCount})
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowLikersModal(false)}
                aria-label="Close likes list"
              >
                <X size={18} />
              </button>
            </div>
            <div className="suggested-list" style={{ maxHeight: 300, overflowY: 'auto' }}>
              {likes.map((liker) => (
                <Link
                  key={liker.userId}
                  to={`/profile/${liker.userId}`}
                  className="suggested-user"
                  onClick={() => setShowLikersModal(false)}
                >
                  <UserAvatar
                    user={{ id: liker.userId, username: liker.username }}
                    size="sm"
                  />
                  <div className="suggested-user-info">
                    <div className="suggested-user-name">{liker.username}</div>
                  </div>
                  <span className="btn btn-sm btn-soft">View</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
