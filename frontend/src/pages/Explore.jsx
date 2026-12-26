import React, { useState, useEffect, useCallback } from 'react';
import { Search, Compass, X, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import * as postService from '../services/postService';
import ExploreGrid from '../components/ExploreGrid';

const EXPLORE_FILTERS = ['All', '#CleanUI', '#Architecture', '#DeskSetup', '#SlowMornings', '#Travel'];

export default function Explore() {
  const { searchQuery, setSearchQuery, trendingTopics } = useSocial();
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchExplorePosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await postService.getFeed({
        page: 1,
        limit: 24,
        type: 'photos',
        tag: selectedTopic,
        search: searchQuery,
      });
      setItems(Array.isArray(data?.posts) ? data.posts : []);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load explore posts.');
    } finally {
      setLoading(false);
    }
  }, [selectedTopic, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(fetchExplorePosts, searchQuery ? 260 : 0);
    return () => window.clearTimeout(timer);
  }, [fetchExplorePosts, searchQuery]);

  return (
    <div>
      {/* Hero Search Section */}
      <section className="explore-hero" aria-label="Explore discovery">
        <div className="feed-welcome-kicker">
          <Compass size={15} />
          Discover Community Photos
        </div>
        <h1 className="feed-title">Explore Socially</h1>
        <p className="feed-subtitle">
          Browse real photo posts, topics, and creators shared across the network.
        </p>

        <div className="explore-search-wrap">
          <Search size={18} className="explore-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="explore-search-input"
            placeholder="Search visual stories, creators, or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search explore gallery"
          />
          {searchQuery && (
            <button
              type="button"
              className="navbar-search-clear"
              style={{ right: 12 }}
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </section>

      {/* Topic Pills */}
      <div className="explore-topics" role="tablist" aria-label="Explore topics">
        {EXPLORE_FILTERS.map((topic) => (
          <button
            key={topic}
            type="button"
            role="tab"
            aria-selected={selectedTopic === topic}
            className={`feed-tab ${selectedTopic === topic ? 'feed-tab--active' : ''}`}
            onClick={() => setSelectedTopic(topic)}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Section Header */}
      <div className="feed-section-heading">
        <h2
          className="feed-section-title"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
        >
          <TrendingUp size={17} color="#4F46E5" />
          Featured Gallery
        </h2>
        <span className="feed-section-count">
          {items.length} {items.length === 1 ? 'photo' : 'photos'}
        </span>
      </div>

      {error && (
        <div
          className="card"
          style={{
            padding: 16,
            marginBottom: 20,
            borderColor: 'var(--color-danger-border)',
            background: 'var(--color-danger-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#b91c1c' }}>
            <AlertCircle size={17} /> {error}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchExplorePosts}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="explore-grid">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 16 }} />
          ))}
        </div>
      ) : (
        <ExploreGrid items={items} />
      )}

      {/* Trending Topic Cards */}
      <div className="feed-section-heading" style={{ marginTop: 32 }}>
        <h2 className="feed-section-title">Trending Topics</h2>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
          gap: 12,
        }}
      >
        {trendingTopics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            className="card card-interactive"
            style={{ padding: 16, textAlign: 'left' }}
            onClick={() =>
              setSelectedTopic(EXPLORE_FILTERS.includes(topic.tag) ? topic.tag : 'All')
            }
          >
            <div className="trending-category">{topic.category}</div>
            <div className="trending-tag" style={{ fontSize: '1rem', marginTop: 2 }}>
              {topic.tag}
            </div>
            <div className="trending-count" style={{ marginTop: 4 }}>
              {topic.postsCount}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
