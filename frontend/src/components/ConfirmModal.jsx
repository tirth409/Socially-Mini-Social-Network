import React, { useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { useSocial } from '../context/SocialContext';

export default function ConfirmModal() {
  const { postToDelete, isDeletingPost, cancelDeletePost, confirmDeletePost } = useSocial();

  useEffect(() => {
    if (!postToDelete) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') cancelDeletePost();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [postToDelete, cancelDeletePost]);

  if (!postToDelete) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={cancelDeletePost}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon-wrap" aria-hidden="true">
          <Trash2 size={22} />
        </div>
        <h2 id="delete-modal-title" className="modal-title">
          Delete this post?
        </h2>
        <p className="modal-body">
          This will permanently remove the post and its associated image from Socially. This action
          cannot be undone.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={cancelDeletePost}
            disabled={isDeletingPost}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={confirmDeletePost}
            disabled={isDeletingPost}
          >
            <Trash2 size={15} />
            {isDeletingPost ? 'Deleting...' : 'Delete Post'}
          </button>
        </div>
      </div>
    </div>
  );
}
