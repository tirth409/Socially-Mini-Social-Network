import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Grid3X3,
  List,
  Heart,
  MessageCircle,
  FileText,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import * as userService from '../services/userService';
import * as postService from '../services/postService';
import { normalizeUserForAvatar } from '../utils/formatters';
import ProfileHeader from '../components/ProfileHeader';
import PostCard from '../components/PostCard';

export default function Profile() {
  const { id: routeUserId } = useParams();
  const navigate = useNavigate();
  const { currentUser, authLoading, posts: feedPosts, showToast } = useSocial();

  const targetUserId = routeUserId || currentUser?.id;
  const isOwnProfile = Boolean(currentUser && targetUserId === currentUser.id);

  const [profileUser, setProfileUser] = useState(null);
  const [profilePosts, setProfilePosts] = useState([]);
  const [stats, setStats] = useState({ totalPosts: 0, totalLikes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('feed');

  const loadProfile = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await userService.getUserProfile(targetUserId);
      setProfileUser(normalizeUserForAvatar(data.user));
      setProfilePosts(Array.isArray(data.posts) ? data.posts : []);
      setStats(data.stats || { totalPosts: data.posts?.length || 0, totalLikes: 0 });
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load this profile.');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    if (authLoading && !routeUserId) return;
    loadProfile();
  }, [authLoading, routeUserId, loadProfile]);

  // Keep profile posts in sync when a post is deleted from the confirmation modal
  useEffect(() => {
    if (!feedPosts || profilePosts.length === 0) return;
    setProfilePosts((prev) => {
      const existingFeedIds = new Set(feedPosts.map((p) => p.id || p._id));
      // Only remove posts that belonged to own profile and were removed
      if (isOwnProfile && prev.some((p) => !existingFeedIds.has(p.id || p._id))) {
        const updated = prev.filter((p) => existingFeedIds.has(p.id || p._id));
        if (updated.length !== prev.length) {
          setStats({
            totalPosts: updated.length,
            totalLikes: updated.reduce((sum, p) => sum + (p.likesCount ?? p.likes?.length ?? 0), 0),
          });
          return updated;
        }
      }
      return prev;
    });
  }, [feedPosts, isOwnProfile, profilePosts.length]);

  const handleProfileLike = async (postId) => {
    if (!currentUser) {
      showToast('Sign in required', 'Please log in to like posts.', 'warning');
      return { requiresAuth: true };
    }
    let snapshot = null;
    setProfilePosts((prev) =>
      prev.map((post) => {
        if ((post.id || post._id) !== postId) return post;
        snapshot = post;
        const nextLiked = !post.isLikedByMe;
        const nextLikes = nextLiked
          ? [...(post.likes || []), { userId: currentUser.id, username: currentUser.username }]
          : (post.likes || []).filter((l) => l.userId !== currentUser.id);
        return {
          ...post,
          isLikedByMe: nextLiked,
          likes: nextLikes,
          likesCount: nextLikes.length,
        };
      })
    );
    try {
      const data = await postService.toggleLike(postId);
      setProfilePosts((prev) => {
        const next = prev.map((post) =>
          (post.id || post._id) === postId
            ? {
                ...post,
                isLikedByMe: data.isLikedByMe,
                likes: data.likes,
                likesCount: data.likesCount,
              }
            : post
        );
        setStats({
          totalPosts: next.length,
          totalLikes: next.reduce((sum, p) => sum + (p.likesCount ?? 0), 0),
        });
        return next;
      });
      return data;
    } catch (err) {
      if (snapshot) {
        setProfilePosts((prev) =>
          prev.map((post) => ((post.id || post._id) === postId ? snapshot : post))
        );
      }
      showToast('Action failed', err.friendlyMessage || 'Could not update like.', 'error');
      return null;
    }
  };

  const handleProfileComment = async (postId, text) => {
    if (!currentUser) {
      showToast('Sign in required', 'Please log in to comment.', 'warning');
      return null;
    }
    const data = await postService.addComment(postId, text);
    if (data?.comment) {
      setProfilePosts((prev) =>
        prev.map((post) => {
          if ((post.id || post._id) !== postId) return post;
          const nextComments = [...(post.comments || []), data.comment];
          return {
            ...post,
            comments: nextComments,
            commentsCount: data.commentsCount ?? nextComments.length,
          };
        })
      );
      showToast('Comment posted', 'Your reply is now live.', 'success');
      return data.comment;
    }
    return null;
  };

  if (!authLoading && !targetUserId) {
    return (
      <div className="card feed-empty">
        <div className="feed-empty-icon">
          <LogIn size={24} />
        </div>
        <h3>Sign in to view your profile</h3>
        <p>Log in or create a Socially account to see your profile and published posts.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <Link to="/login" className="btn btn-primary btn-sm">
            Log In
          </Link>
          <Link to="/signup" className="btn btn-secondary btn-sm">
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="card skeleton-post" style={{ padding: 28 }}>
        <div className="skeleton" style={{ width: '100%', height: 180, marginBottom: 20, borderRadius: 12 }} />
        <div className="skeleton" style={{ width: '38%', height: 22, marginBottom: 10 }} />
        <div className="skeleton" style={{ width: '68%', height: 14 }} />
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="card feed-empty">
        <div className="feed-empty-icon" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          <AlertCircle size={24} />
        </div>
        <h3>Profile unavailable</h3>
        <p>{error || 'This user profile could not be found.'}</p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
          Back to Feed
        </button>
      </div>
    );
  }

  return (
    <div>
      <ProfileHeader
        profileUser={profileUser}
        isOwnProfile={isOwnProfile}
        totalPosts={stats.totalPosts}
        totalLikes={stats.totalLikes}
        onProfileUpdated={(updated) => setProfileUser(updated)}
      />

      <div className="profile-tabs-row">
        <div className="profile-tabs" role="tablist" aria-label="Profile sections">
          <span className="profile-tab profile-tab--active">
            <FileText size={16} />
            Posts ({stats.totalPosts})
          </span>
        </div>

        <div className="profile-view-toggle" role="group" aria-label="Layout toggle">
          <button
            type="button"
            className={`icon-btn ${viewMode === 'feed' ? 'post-action-btn--active' : ''}`}
            onClick={() => setViewMode('feed')}
            aria-label="List view"
            title="Feed view"
          >
            <List size={18} />
          </button>
          <button
            type="button"
            className={`icon-btn ${viewMode === 'grid' ? 'post-action-btn--active' : ''}`}
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            title="Grid view"
          >
            <Grid3X3 size={18} />
          </button>
        </div>
      </div>

      {profilePosts.length === 0 ? (
        <div className="card feed-empty">
          <div className="feed-empty-icon">
            <FileText size={24} />
          </div>
          <h3>No posts yet</h3>
          <p>
            {isOwnProfile
              ? 'Publish a post from the Home feed and it will appear here.'
              : `${profileUser.username} hasn’t published any posts yet.`}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="profile-grid">
          {profilePosts.map((post) => (
            <button
              key={post.id || post._id}
              type="button"
              className="profile-grid-item"
              onClick={() => setViewMode('feed')}
              aria-label={`View post: ${post.text?.slice(0, 40) || 'Photo post'}`}
            >
              {post.image ? (
                <img src={post.image} alt={post.text || 'User post'} loading="lazy" />
              ) : (
                <div className="profile-grid-text-tile">
                  <span className="badge badge-primary" style={{ alignSelf: 'flex-start' }}>
                    {post.tags?.[0] || 'Post'}
                  </span>
                  <p>{post.text}</p>
                </div>
              )}
              <div className="profile-grid-overlay">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Heart size={16} fill="currentColor" /> {post.likesCount ?? post.likes?.length ?? 0}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MessageCircle size={16} fill="currentColor" />{' '}
                  {post.commentsCount ?? post.comments?.length ?? 0}
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="feed-list">
          {profilePosts.map((post) => (
            <PostCard
              key={post.id || post._id}
              post={post}
              onLikeToggle={handleProfileLike}
              onAddComment={handleProfileComment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
