import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, X, Send, Hash, LogIn, UserPlus } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { COMPOSER_TAG_OPTIONS } from '../constants/tags';
import UserAvatar from './UserAvatar';

const MAX_CHARS = 1000;

export default function PostComposer() {
  const {
    currentUser,
    createPost,
    composerRef,
    composerHighlight,
    showToast,
  } = useSocial();

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [showTags, setShowTags] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  if (!currentUser) {
    return (
      <section ref={composerRef} className="card composer-card" aria-label="Sign in to post">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.05rem',
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Share something with Socially
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
              Log in or create an account to post updates, photos, likes, and comments.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/login" className="btn btn-secondary btn-sm">
              <LogIn size={15} />
              Log In
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              <UserPlus size={15} />
              Sign Up
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      showToast('Invalid file', 'Please select a JPEG, PNG, WebP, or GIF image.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('File too large', 'Please pick an image smaller than 5 MB.', 'warning');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 3 ? [...prev, tag] : prev
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!text.trim() && !imageFile) {
      showToast('Add content first', 'Write a message or attach a photo to post.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createPost({
        text,
        imageFile,
        tags: selectedTags,
      });
      if (created) {
        setText('');
        handleRemoveImage();
        setSelectedTags([]);
        setShowTags(false);
      }
    } catch (err) {
      showToast('Post failed', err.friendlyMessage || 'Could not publish your post.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canPost = (text.trim().length > 0 || Boolean(imageFile)) && !isSubmitting;

  return (
    <section
      ref={composerRef}
      className={`card composer-card ${composerHighlight ? 'composer-card--highlight' : ''}`}
      aria-label="Create a new post"
    >
      <form onSubmit={handleSubmit}>
        <div className="composer-top">
          <UserAvatar user={currentUser} size="md" showStatus />
          <div className="composer-input-wrap">
            <textarea
              className="composer-textarea"
              placeholder="What's on your mind?"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
              rows={3}
              aria-label="Write your post"
              disabled={isSubmitting}
            />

            {imagePreview && (
              <div className="composer-preview">
                <img src={imagePreview} alt="Selected upload preview" />
                <button
                  type="button"
                  className="composer-remove-img"
                  onClick={handleRemoveImage}
                  aria-label="Remove selected image"
                  title="Remove image"
                  disabled={isSubmitting}
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {showTags && (
              <div className="composer-tag-row" aria-label="Select up to 3 topic tags">
                {COMPOSER_TAG_OPTIONS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`composer-tag-chip ${isSelected ? 'composer-tag-chip--selected' : ''}`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="composer-footer">
          <div className="composer-tools">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              id="composer-photo-input"
              onChange={handleImageSelect}
            />
            <button
              type="button"
              className="composer-tool-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
            >
              <ImagePlus size={18} color="#4F46E5" />
              <span>Add photo</span>
            </button>

            <button
              type="button"
              className="composer-tool-btn"
              onClick={() => setShowTags((prev) => !prev)}
              disabled={isSubmitting}
            >
              <Hash size={17} color="#6366F1" />
              <span className="composer-tool-label-hide">
                Topics{selectedTags.length > 0 ? ` (${selectedTags.length})` : ''}
              </span>
            </button>
          </div>

          <div className="composer-submit-group">
            {text.length > 0 && (
              <span
                className={`composer-char-count ${
                  text.length > MAX_CHARS - 100 ? 'composer-char-count--warn' : ''
                }`}
              >
                {text.length}/{MAX_CHARS}
              </span>
            )}
            <button type="submit" className="btn btn-primary btn-sm" disabled={!canPost}>
              <Send size={15} />
              {isSubmitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
