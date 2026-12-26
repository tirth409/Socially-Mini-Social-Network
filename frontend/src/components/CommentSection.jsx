import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { formatRelativeTime } from '../utils/formatters';
import UserAvatar from './UserAvatar';

export default function CommentSection({ post, loadingComments = false, onAddComment }) {
  const { currentUser, addComment, showToast } = useSocial();
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const postId = post.id || post._id;
  const comments = Array.isArray(post.comments) ? post.comments : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || isSubmitting) return;

    if (!currentUser) {
      showToast('Sign in required', 'Please log in to post a comment.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const handler = onAddComment || addComment;
      const saved = await handler(postId, trimmed);
      if (saved) setCommentText('');
    } catch (err) {
      showToast('Comment failed', err.friendlyMessage || 'Could not post comment.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="comments-section">
      {loadingComments ? (
        <p className="comments-empty">Loading comments...</p>
      ) : comments.length > 0 ? (
        <ul className="comments-list">
          {comments.map((comment) => (
            <li key={comment.id || comment._id} className="comment-item">
              <Link to={`/profile/${comment.userId}`}>
                <UserAvatar
                  user={{
                    id: comment.userId,
                    username: comment.username,
                    avatar: comment.userAvatar,
                  }}
                  size="sm"
                />
              </Link>
              <div className="comment-bubble">
                <div className="comment-header">
                  <Link to={`/profile/${comment.userId}`} className="comment-author">
                    {comment.username || 'Member'}
                  </Link>
                  <span className="comment-time">{formatRelativeTime(comment.createdAt)}</span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="comments-empty">No comments yet. Start the conversation below.</p>
      )}

      {currentUser ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <UserAvatar user={currentUser} size="sm" />
          <div className="comment-input-wrap">
            <input
              type="text"
              className="comment-input"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={500}
              disabled={isSubmitting}
              aria-label="Write a comment"
            />
            <button
              type="submit"
              className="comment-send-btn"
              disabled={!commentText.trim() || isSubmitting}
              aria-label="Submit comment"
            >
              <Send size={14} />
            </button>
          </div>
        </form>
      ) : (
        <p className="comments-empty" style={{ paddingBottom: 0 }}>
          <Link to="/login" className="auth-link">
            Log in
          </Link>{' '}
          to join the conversation.
        </p>
      )}
    </div>
  );
}
