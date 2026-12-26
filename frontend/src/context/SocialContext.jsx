import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import * as authService from '../services/authService';
import * as postService from '../services/postService';
import * as userService from '../services/userService';
import { normalizeUserForAvatar } from '../utils/formatters';

const SocialContext = createContext(null);

const FEED_PAGE_LIMIT = 10;

export function SocialProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: FEED_PAGE_LIMIT,
    total: 0,
    totalPages: 1,
    hasMore: false,
  });

  const [communityStats, setCommunityStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalLikes: 0,
  });
  const [recentCreators, setRecentCreators] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [composerHighlight, setComposerHighlight] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [postToDelete, setPostToDelete] = useState(null);
  const [isDeletingPost, setIsDeletingPost] = useState(false);

  const composerRef = useRef(null);

  const showToast = useCallback((title, message = '', type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const fetchCommunityStats = useCallback(async () => {
    try {
      const data = await userService.getCommunityStats();
      if (data?.stats) setCommunityStats(data.stats);
      if (Array.isArray(data?.creators)) {
        setRecentCreators(data.creators.map(normalizeUserForAvatar));
      }
    } catch (_err) {
      // Non-blocking widget refresh
    }
  }, []);

  const fetchFeed = useCallback(
    async ({ page = 1, append = false, tag = activeTag, search = searchQuery } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setPostsLoading(true);
      }
      setFeedError('');

      try {
        const data = await postService.getFeed({
          page,
          limit: FEED_PAGE_LIMIT,
          tag,
          search,
        });

        const nextPosts = Array.isArray(data?.posts) ? data.posts : [];
        setPosts((prev) => {
          if (!append) return nextPosts;
          const existingIds = new Set(prev.map((p) => p.id || p._id));
          return [...prev, ...nextPosts.filter((p) => !existingIds.has(p.id || p._id))];
        });

        if (data?.pagination) {
          setPagination(data.pagination);
        }
      } catch (err) {
        setFeedError(err.friendlyMessage || 'Could not load posts from the server.');
      } finally {
        setPostsLoading(false);
        setLoadingMore(false);
      }
    },
    [activeTag, searchQuery]
  );

  // Restore authenticated session on mount via HttpOnly cookie
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const data = await authService.getMe();
        if (active && data?.user) {
          setCurrentUser(normalizeUserForAvatar(data.user));
        }
      } catch (_err) {
        if (active) setCurrentUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  // Refresh public feed whenever auth finishes loading or filters/search change
  useEffect(() => {
    if (authLoading) return;
    const timer = window.setTimeout(() => {
      fetchFeed({ page: 1, append: false, tag: activeTag, search: searchQuery });
    }, searchQuery ? 260 : 0);

    return () => window.clearTimeout(timer);
  }, [authLoading, activeTag, searchQuery, currentUser?.id, fetchFeed]);

  // Load community stats
  useEffect(() => {
    fetchCommunityStats();
  }, [fetchCommunityStats]);

  const loadMorePosts = useCallback(() => {
    if (!pagination.hasMore || loadingMore) return;
    fetchFeed({
      page: pagination.page + 1,
      append: true,
      tag: activeTag,
      search: searchQuery,
    });
  }, [pagination.hasMore, pagination.page, loadingMore, fetchFeed, activeTag, searchQuery]);

  // Auth actions
  const login = useCallback(
    async ({ email, password }) => {
      const data = await authService.login({ email, password });
      const normalized = normalizeUserForAvatar(data.user);
      setCurrentUser(normalized);
      showToast('Welcome back!', `Signed in as ${normalized.username}.`, 'success');
      fetchCommunityStats();
      return normalized;
    },
    [showToast, fetchCommunityStats]
  );

  const signup = useCallback(
    async ({ username, email, password }) => {
      const data = await authService.signup({ username, email, password });
      const normalized = normalizeUserForAvatar(data.user);
      setCurrentUser(normalized);
      showToast('Account created!', `Welcome to Socially, ${normalized.username}.`, 'success');
      fetchCommunityStats();
      return normalized;
    },
    [showToast, fetchCommunityStats]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (_err) {
      // Clear local state even if network blips
    }
    setCurrentUser(null);
    setPosts((prev) => prev.map((post) => ({ ...post, isLikedByMe: false })));
    showToast('Logged out', 'Your session has been cleared securely.', 'info');
  }, [showToast]);

  // Create Post (text, image, or both)
  const createPost = useCallback(
    async ({ text, imageFile, tags }) => {
      const data = await postService.createPost({ text, imageFile, tags });
      if (data?.post) {
        setPosts((prev) => [data.post, ...prev]);
        setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
        setCommunityStats((prev) => ({ ...prev, totalPosts: prev.totalPosts + 1 }));
        showToast('Post published!', 'Your post is now live in the Socially feed.', 'success');
        return data.post;
      }
      return null;
    },
    [showToast]
  );

  // Optimistic Like / Unlike toggle with rollback on failure
  const toggleLike = useCallback(
    async (postId) => {
      if (!currentUser) {
        showToast('Sign in required', 'Please log in to like posts.', 'warning');
        return { requiresAuth: true };
      }

      let previousSnapshot = null;

      setPosts((prev) =>
        prev.map((post) => {
          const id = post.id || post._id;
          if (id !== postId) return post;
          previousSnapshot = post;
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
        setPosts((prev) =>
          prev.map((post) => {
            const id = post.id || post._id;
            if (id !== postId) return post;
            return {
              ...post,
              isLikedByMe: data.isLikedByMe,
              likes: data.likes,
              likesCount: data.likesCount,
            };
          })
        );
        return data;
      } catch (err) {
        if (previousSnapshot) {
          setPosts((prev) =>
            prev.map((post) => ((post.id || post._id) === postId ? previousSnapshot : post))
          );
        }
        showToast('Action failed', err.friendlyMessage || 'Could not update like status.', 'error');
        return null;
      }
    },
    [currentUser, showToast]
  );

  // Fetch comments for a post
  const fetchPostComments = useCallback(async (postId) => {
    const data = await postService.getComments(postId);
    setPosts((prev) =>
      prev.map((post) => {
        if ((post.id || post._id) !== postId) return post;
        return {
          ...post,
          comments: data.comments || [],
          commentsCount: data.commentsCount ?? (data.comments?.length || 0),
        };
      })
    );
    return data.comments || [];
  }, []);

  // Add comment
  const addComment = useCallback(
    async (postId, text) => {
      if (!currentUser) {
        showToast('Sign in required', 'Please log in to comment on posts.', 'warning');
        return null;
      }
      const data = await postService.addComment(postId, text);
      if (data?.comment) {
        setPosts((prev) =>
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
    },
    [currentUser, showToast]
  );

  // Delete Post with confirmation modal
  const requestDeletePost = useCallback((post) => {
    setPostToDelete(post);
  }, []);

  const cancelDeletePost = useCallback(() => {
    if (isDeletingPost) return;
    setPostToDelete(null);
  }, [isDeletingPost]);

  const confirmDeletePost = useCallback(async () => {
    if (!postToDelete) return null;
    const targetId = postToDelete.id || postToDelete._id;
    setIsDeletingPost(true);
    try {
      await postService.deletePost(targetId);
      setPosts((prev) => prev.filter((p) => (p.id || p._id) !== targetId));
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      setCommunityStats((prev) => ({
        ...prev,
        totalPosts: Math.max(0, prev.totalPosts - 1),
      }));
      setPostToDelete(null);
      showToast('Post deleted', 'Removed from the database successfully.', 'info');
      return targetId;
    } catch (err) {
      showToast('Delete failed', err.friendlyMessage || 'Could not delete post.', 'error');
      return null;
    } finally {
      setIsDeletingPost(false);
    }
  }, [postToDelete, showToast]);

  // Update authenticated user profile
  const updateProfile = useCallback(
    async (updates) => {
      const data = await userService.updateMyProfile(updates);
      const updatedUser = normalizeUserForAvatar(data.user);
      setCurrentUser(updatedUser);
      if (updates.username) {
        setPosts((prev) =>
          prev.map((post) =>
            post.userId === updatedUser.id
              ? { ...post, username: updatedUser.username }
              : post
          )
        );
      }
      showToast('Profile updated', 'Your profile changes have been saved.', 'success');
      fetchCommunityStats();
      return updatedUser;
    },
    [showToast, fetchCommunityStats]
  );

  const focusComposer = useCallback(() => {
    setIsMobileDrawerOpen(false);
    window.setTimeout(() => {
      if (composerRef.current) {
        composerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const textarea = composerRef.current.querySelector('textarea');
        if (textarea) textarea.focus();
        setComposerHighlight(true);
        window.setTimeout(() => setComposerHighlight(false), 1600);
      }
    }, 80);
  }, []);

  // Dynamically derive trending tags from real MongoDB posts
  const trendingTopics = React.useMemo(() => {
    const counts = new Map();
    for (const post of posts) {
      for (const tag of post.tags || []) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count], idx) => ({
        id: `trend-${idx}`,
        category: 'Community Topic',
        tag,
        postsCount: `${count} ${count === 1 ? 'post' : 'posts'}`,
      }));

    if (sorted.length > 0) return sorted;

    return ['#CleanUI', '#ReactJS', '#DeskSetup', '#Architecture'].map((tag, idx) => ({
      id: `topic-${idx}`,
      category: 'Explore Topic',
      tag,
      postsCount: 'Filter feed',
    }));
  }, [posts]);

  return (
    <SocialContext.Provider
      value={{
        currentUser,
        authLoading,
        posts,
        postsLoading,
        loadingMore,
        feedError,
        pagination,
        fetchFeed,
        loadMorePosts,
        communityStats,
        recentCreators,
        trendingTopics,
        searchQuery,
        setSearchQuery,
        activeTag,
        setActiveTag,
        isMobileDrawerOpen,
        setIsMobileDrawerOpen,
        composerRef,
        composerHighlight,
        focusComposer,
        login,
        signup,
        logout,
        createPost,
        toggleLike,
        fetchPostComments,
        addComment,
        postToDelete,
        isDeletingPost,
        requestDeletePost,
        cancelDeletePost,
        confirmDeletePost,
        updateProfile,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </SocialContext.Provider>
  );
}

export function useSocial() {
  const ctx = useContext(SocialContext);
  if (!ctx) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return ctx;
}
