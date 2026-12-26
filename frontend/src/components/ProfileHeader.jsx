import React, { useState } from 'react';
import { MapPin, Calendar, Link as LinkIcon, Edit3, Share2, X } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { formatJoinDate, getHandle } from '../utils/formatters';
import UserAvatar from './UserAvatar';

export default function ProfileHeader({
  profileUser,
  isOwnProfile,
  totalPosts,
  totalLikes,
  onProfileUpdated,
}) {
  const { updateProfile, showToast } = useSocial();
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formState, setFormState] = useState({
    username: profileUser.username || '',
    bio: profileUser.bio || '',
    location: profileUser.location || '',
    website: profileUser.website || '',
  });

  const openEditModal = () => {
    setFormState({
      username: profileUser.username || '',
      bio: profileUser.bio || '',
      location: profileUser.location || '',
      website: profileUser.website || '',
    });
    setEditOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formState.username.trim() || saving) return;
    setSaving(true);
    try {
      const updated = await updateProfile({
        username: formState.username.trim(),
        bio: formState.bio.trim(),
        location: formState.location.trim(),
        website: formState.website.trim(),
      });
      if (onProfileUpdated) onProfileUpdated(updated);
      setEditOpen(false);
    } catch (err) {
      showToast('Update failed', err.friendlyMessage || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/profile/${profileUser.id || profileUser._id}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast('Profile link copied', 'Shareable profile URL copied to clipboard.', 'info');
  };

  return (
    <>
      <section className="card profile-card" aria-label="User profile header">
        <div className="profile-cover">
          <img src="/images/cover.jpg" alt="Profile cover banner" />
        </div>

        <div className="profile-body">
          <div className="profile-top-row">
            <div className="profile-avatar-frame">
              <UserAvatar user={profileUser} size="xl" />
            </div>

            <div className="profile-actions">
              {isOwnProfile && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={openEditModal}>
                  <Edit3 size={15} />
                  Edit Profile
                </button>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={handleShare}>
                <Share2 size={15} />
                Share
              </button>
            </div>
          </div>

          <div className="profile-name-row">
            <h1 className="profile-name">{profileUser.username}</h1>
            {profileUser.role && <span className="badge badge-primary">{profileUser.role}</span>}
          </div>
          <p className="profile-handle">@{getHandle(profileUser.username)}</p>

          <p className="profile-bio">
            {profileUser.bio || 'No bio added yet.'}
          </p>

          <div className="profile-meta-list">
            {profileUser.location && (
              <span className="profile-meta-item">
                <MapPin size={15} />
                {profileUser.location}
              </span>
            )}
            {profileUser.website && (
              <span className="profile-meta-item">
                <LinkIcon size={15} />
                <a
                  href={
                    profileUser.website.startsWith('http')
                      ? profileUser.website
                      : `https://${profileUser.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {profileUser.website}
                </a>
              </span>
            )}
            <span className="profile-meta-item">
              <Calendar size={15} />
              Joined {formatJoinDate(profileUser.createdAt)}
            </span>
          </div>

          <div className="profile-stats-bar">
            <div className="profile-stat">
              <span className="profile-stat-num">{totalPosts}</span>
              <span className="profile-stat-lbl">{totalPosts === 1 ? 'Post' : 'Posts'}</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-num">{totalLikes.toLocaleString()}</span>
              <span className="profile-stat-lbl">Total Likes</span>
            </div>
          </div>
        </div>
      </section>

      {editOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          onClick={() => !saving && setEditOpen(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 id="edit-profile-title" className="modal-title" style={{ marginBottom: 0 }}>
                Edit Profile
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditOpen(false)}
                aria-label="Close modal"
                disabled={saving}
              >
                <X size={18} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSaveProfile}>
              <div className="form-field">
                <label className="form-label" htmlFor="edit-name">
                  Username
                </label>
                <input
                  id="edit-name"
                  type="text"
                  className="modal-input-plain"
                  value={formState.username}
                  onChange={(e) => setFormState((s) => ({ ...s, username: e.target.value }))}
                  required
                  minLength={2}
                  maxLength={40}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="edit-bio">
                  Bio
                </label>
                <textarea
                  id="edit-bio"
                  className="modal-textarea"
                  value={formState.bio}
                  onChange={(e) => setFormState((s) => ({ ...s, bio: e.target.value }))}
                  maxLength={220}
                  placeholder="Tell the community about yourself..."
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="edit-location">
                  Location
                </label>
                <input
                  id="edit-location"
                  type="text"
                  className="modal-input-plain"
                  value={formState.location}
                  onChange={(e) => setFormState((s) => ({ ...s, location: e.target.value }))}
                  placeholder="e.g. Pune, India"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="edit-website">
                  Website
                </label>
                <input
                  id="edit-website"
                  type="text"
                  className="modal-input-plain"
                  value={formState.website}
                  onChange={(e) => setFormState((s) => ({ ...s, website: e.target.value }))}
                  placeholder="e.g. yourportfolio.com"
                />
              </div>

              <div className="modal-actions" style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
