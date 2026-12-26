import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal, Link2, Trash2, User } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { formatRelativeTime, getHandle } from '../utils/formatters';
import UserAvatar from './UserAvatar';
import PostActions from './PostActions';
import CommentSection from './CommentSection';

export default function PostCard({
  post,
  defaultCommentsOpen = false,
  onLikeToggle,
  onAddComment,
}) {
  const {
    currentUser,
    requestDeletePost,
    fetchPostComments,
    setActiveTag,
    showToast,
  } = useSocial();

  const [menuOpen, setMenuOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(defaultCommentsOpen);
  const [loadingComments, setLoadingComments] = useState(false);
  const menuRef = useRef(null);

  const postId = post.id || post._id;
  const authorId = post.userId;
  const isOwner = Boolean(currentUser && currentUser.id === authorId);
  const isImageOnly = Boolean(post.image && (!post.text || !post.text.trim()));
  const authorForAvatar = {
    id: authorId,
    username: post.username,
    avatar: post.userAvatar,
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleToggleComments = async () => {
    const nextOpen = !commentsOpen;
    setCommentsOpen(nextOpen);
    if (nextOpen && !onAddComment) {
      setLoadingComments(true);
      try {
        await fetchPostComments(postId);
      } catch (_err) {
        // Keep existing cached comments if refresh fails
      } finally {
        setLoadingComments(false);
      }
    }
  };

  return (
    <article className="card post-card" aria-label={`Post by ${post.username}`}>
      <header className="post-header">
        <div className="post-author">
          <Link to={isOwner ? '/profile' : `/profile/${authorId}`}>
            <UserAvatar user={authorForAvatar} size="md" />
          </Link>
          <div className="post-author-meta">
            <div className="post-author-row">
              <Link
                to={isOwner ? '/profile' : `/profile/${authorId}`}
                className="post-author-name"
              >
                {post.username}
              </Link>
              {isImageOnly && (
                <span
                  className="badge badge-muted"
                  style={{ fontSize: '0.68rem', padding: '2px 7px' }}
                >
                  Photo
                </span>
              )}
            </div>
            <div className="post-meta-line">
              <span>@{getHandle(post.username)}</span>
              <span className="post-meta-dot">•</span>
              <time dateTime={post.createdAt}>{formatRelativeTime(post.createdAt)}</time>
              {post.userLocation && (
                <>
                  <span className="post-meta-dot">•</span>
                  <span>{post.userLocation}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="post-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Post options"
            aria-expanded={menuOpen}
          >
            <MoreHorizontal size={19} />
          </button>

          {menuOpen && (
            <div className="dropdown-menu" role="menu">
              <Link
                to={isOwner ? '/profile' : `/profile/${authorId}`}
                className="dropdown-item"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <User size={15} />
                View author profile
              </Link>
              <button
                type="button"
                className="dropdown-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard
                      .writeText(`${window.location.origin}/profile/${authorId}`)
                      .catch(() => {});
                  }
                  showToast('Link copied', 'Profile link copied to clipboard.', 'info');
                }}
              >
                <Link2 size={15} />
                Copy link
              </button>
              {isOwner && (
                <>
                  <div className="dropdown-divider" />
                  <button
                    type="button"
                    className="dropdown-item dropdown-item--danger"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      requestDeletePost(post);
                    }}
                  >
                    <Trash2 size={15} />
                    Delete post
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {(post.text || post.tags?.length > 0) && (
        <div className="post-body">
          {post.text && <p className="post-content">{post.text}</p>}
          {post.tags?.length > 0 && (
            <div className="post-tags">
              {post.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="post-tag"
                  onClick={() => setActiveTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {post.image && (
        <div className={`post-media ${isImageOnly ? 'post-media--only' : ''}`}>
          <img
            src={post.image}
            alt={post.text ? post.text.slice(0, 80) : `Photo by ${post.username}`}
            loading="lazy"
          />
        </div>
      )}

      <PostActions
        post={post}
        commentsOpen={commentsOpen}
        onToggleComments={handleToggleComments}
        onLikeToggle={onLikeToggle}
      />

      {commentsOpen && (
        <CommentSection
          post={post}
          loadingComments={loadingComments}
          onAddComment={onAddComment}
        />
      )}
    </article>
  );
}
