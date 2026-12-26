import React from 'react';
import { Sparkles, ChevronDown, SearchX, RefreshCw, AlertCircle } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { FEED_TABS } from '../constants/tags';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';

export default function Home() {
  const {
    currentUser,
    posts,
    postsLoading,
    loadingMore,
    feedError,
    pagination,
    fetchFeed,
    loadMorePosts,
    searchQuery,
    setSearchQuery,
    activeTag,
    setActiveTag,
  } = useSocial();

  return (
    <div>
      {/* Welcome Heading */}
      <div className="feed-header">
        <div>
          <div className="feed-welcome-kicker">
            <Sparkles size={14} />
            {currentUser
              ? `Welcome back, ${currentUser.username.split(' ')[0]}`
              : 'Welcome to Socially'}
          </div>
          <h1 className="feed-title">Social Feed</h1>
          <p className="feed-subtitle">
            Share ideas, photos, and conversations with the Socially community.
          </p>
        </div>
      </div>

      {/* Create Post Composer */}
      <PostComposer />

      {/* Feed Filter Tabs */}
      <div className="feed-tabs" role="tablist" aria-label="Filter social feed">
        {FEED_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTag === tab}
            className={`feed-tab ${activeTag === tab ? 'feed-tab--active' : ''}`}
            onClick={() => setActiveTag(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Section Heading */}
      <div className="feed-section-heading">
        <h2 className="feed-section-title">
          {searchQuery
            ? `Results for "${searchQuery}"`
            : activeTag === 'All'
            ? 'Latest Posts'
            : activeTag === 'Photos'
            ? 'Photo Posts'
            : `Posts tagged ${activeTag}`}
        </h2>
        <span className="feed-section-count">
          {pagination.total} {pagination.total === 1 ? 'post' : 'posts'}
        </span>
      </div>

      {/* Error State */}
      {feedError && (
        <div
          className="card"
          style={{
            padding: '18px 20px',
            marginBottom: 20,
            borderColor: 'var(--color-danger-border)',
            background: 'var(--color-danger-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
          role="alert"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#b91c1c' }}>
            <AlertCircle size={18} />
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{feedError}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fetchFeed({ page: 1, append: false })}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Initial Loading Skeletons */}
      {postsLoading ? (
        <div className="feed-list" aria-label="Loading posts">
          {[1, 2].map((key) => (
            <div key={key} className="card skeleton-post">
              <div className="skeleton-post-head">
                <div className="skeleton" style={{ width: 42, height: 42, borderRadius: '50%' }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ width: '34%', height: 14, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: '22%', height: 11 }} />
                </div>
              </div>
              <div className="skeleton" style={{ width: '100%', height: 14, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: '76%', height: 14, marginBottom: 16 }} />
              <div className="skeleton" style={{ width: '100%', height: 210, borderRadius: 12 }} />
            </div>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="feed-list">
          {posts.map((post, idx) => (
            <PostCard
              key={post.id || post._id}
              post={post}
              defaultCommentsOpen={idx === 0}
            />
          ))}

          {loadingMore && (
            <div className="card skeleton-post" aria-label="Loading more posts">
              <div className="skeleton-post-head">
                <div className="skeleton" style={{ width: 42, height: 42, borderRadius: '50%' }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ width: '36%', height: 14, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: '24%', height: 11 }} />
                </div>
              </div>
              <div className="skeleton" style={{ width: '100%', height: 14, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: '78%', height: 14 }} />
            </div>
          )}
        </div>
      ) : (
        !feedError && (
          <div className="card feed-empty">
            <div className="feed-empty-icon">
              <SearchX size={24} />
            </div>
            <h3>No posts found</h3>
            <p>
              {searchQuery || activeTag !== 'All'
                ? 'Try clearing your active filter or searching with another keyword.'
                : 'Be the first member to publish a post on Socially!'}
            </p>
            {(searchQuery || activeTag !== 'All') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setActiveTag('All');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        )
      )}

      {/* Load More Pagination */}
      {!postsLoading && posts.length > 0 && (
        <div className="feed-load-more">
          {pagination.hasMore ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={loadMorePosts}
              disabled={loadingMore}
            >
              <ChevronDown size={17} />
              {loadingMore ? 'Loading posts...' : 'Load More Posts'}
            </button>
          ) : (
            <p className="feed-end-text">You’re all caught up.</p>
          )}
        </div>
      )}
    </div>
  );
}
