import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Users, ArrowUpRight, Info, LogIn, UserPlus } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { getHandle } from '../utils/formatters';
import UserAvatar from './UserAvatar';

export default function RightSidebar() {
  const {
    currentUser,
    communityStats,
    recentCreators,
    trendingTopics,
    setActiveTag,
  } = useSocial();
  const navigate = useNavigate();

  const handleTrendClick = (tag) => {
    setActiveTag(tag);
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside className="sidebar-right" aria-label="Community and trending information">
      {/* User Profile Summary / Guest CTA */}
      <div className="card widget-card">
        {currentUser ? (
          <>
            <div className="summary-top">
              <Link to="/profile">
                <UserAvatar user={currentUser} size="lg" showRing showStatus />
              </Link>
              <div className="summary-info">
                <Link to="/profile" className="summary-name">
                  <span>{currentUser.username}</span>
                </Link>
                <div className="summary-handle">@{getHandle(currentUser.username)}</div>
              </div>
            </div>
            <p className="summary-bio">
              {currentUser.bio || 'Welcome to Socially! Share your thoughts, photos, and ideas.'}
            </p>
            <div className="summary-stats">
              <div>
                <div className="summary-stat-value">{communityStats.totalPosts}</div>
                <div className="summary-stat-label">Feed Posts</div>
              </div>
              <div>
                <div className="summary-stat-value">{communityStats.totalUsers}</div>
                <div className="summary-stat-label">Members</div>
              </div>
              <div>
                <div className="summary-stat-value">{communityStats.totalLikes}</div>
                <div className="summary-stat-label">Likes</div>
              </div>
            </div>
          </>
        ) : (
          <div>
            <h2 className="widget-title" style={{ marginBottom: 8 }}>
              Join Socially
            </h2>
            <p className="platform-intro" style={{ marginBottom: 14 }}>
              Sign in or create an account to publish posts with photos, like stories, and join the
              conversation.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link to="/signup" className="btn btn-primary btn-sm btn-block">
                <UserPlus size={15} />
                Create Account
              </Link>
              <Link to="/login" className="btn btn-secondary btn-sm btn-block">
                <LogIn size={15} />
                Log In
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Trending Topics */}
      <div className="card widget-card">
        <div className="widget-header">
          <h2 className="widget-title">
            <TrendingUp size={17} color="#4F46E5" />
            Trending Topics
          </h2>
          <Link to="/explore" className="widget-link">
            See all
          </Link>
        </div>
        <div className="trending-list">
          {trendingTopics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              className="trending-item"
              onClick={() => handleTrendClick(topic.tag)}
            >
              <div>
                <div className="trending-category">{topic.category}</div>
                <div className="trending-tag">{topic.tag}</div>
                <div className="trending-count">{topic.postsCount}</div>
              </div>
              <ArrowUpRight size={16} color="#94A3B8" />
            </button>
          ))}
        </div>
      </div>

      {/* Community Members */}
      {recentCreators.length > 0 && (
        <div className="card widget-card">
          <div className="widget-header">
            <h2 className="widget-title">
              <Users size={17} color="#4F46E5" />
              Community Members
            </h2>
          </div>
          <div className="suggested-list">
            {recentCreators.slice(0, 4).map((person) => (
              <Link
                key={person.id}
                to={`/profile/${person.id}`}
                className="suggested-user"
                style={{ textDecoration: 'none' }}
              >
                <UserAvatar user={person} size="sm" />
                <div className="suggested-user-info">
                  <div className="suggested-user-name">{person.username}</div>
                  <div className="suggested-user-role">@{getHandle(person.username)}</div>
                </div>
                <span className="btn btn-sm btn-soft">View</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Platform Info */}
      <div className="card widget-card">
        <div className="widget-header" style={{ marginBottom: 12 }}>
          <h2 className="widget-title">
            <Info size={17} color="#4F46E5" />
            About Socially
          </h2>
        </div>
        <div className="community-stats" style={{ marginBottom: 0 }}>
          <div className="community-stat-box">
            <div className="community-stat-num">{communityStats.totalPosts}</div>
            <div className="community-stat-lbl">Total Posts</div>
          </div>
          <div className="community-stat-box">
            <div className="community-stat-num">{communityStats.totalLikes}</div>
            <div className="community-stat-lbl">Total Likes</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
