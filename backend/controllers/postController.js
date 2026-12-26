const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../config/cloudinary');

function parseTags(rawTags) {
  if (!rawTags) return [];
  let list = [];
  if (Array.isArray(rawTags)) {
    list = rawTags;
  } else if (typeof rawTags === 'string') {
    try {
      const parsed = JSON.parse(rawTags);
      list = Array.isArray(parsed) ? parsed : rawTags.split(',');
    } catch (_err) {
      list = rawTags.split(',');
    }
  }
  return list
    .map((t) => String(t).trim())
    .filter(Boolean)
    .map((t) => (t.startsWith('#') ? t : `#${t}`))
    .slice(0, 5);
}

function serializePost(post, currentUserId, userAvatarMap = new Map(), userMetaMap = new Map()) {
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const ownerId = post.userId.toString();
  const isLikedByMe = currentUserId
    ? likes.some((like) => like.userId.toString() === currentUserId)
    : false;
  const authorMeta = userMetaMap.get(ownerId) || {};

  return {
    _id: post._id,
    id: post._id.toString(),
    userId: ownerId,
    username: post.username,
    userAvatar: userAvatarMap.get(ownerId) || '',
    userLocation: authorMeta.location || '',
    userRole: authorMeta.role || '',
    text: post.text || '',
    image: post.image || '',
    imagePublicId: post.imagePublicId || '',
    tags: Array.isArray(post.tags) ? post.tags : [],
    likes: likes.map((l) => ({
      userId: l.userId.toString(),
      username: l.username,
    })),
    likesCount: likes.length,
    isLikedByMe,
    comments: comments.map((c) => {
      const commenterId = c.userId.toString();
      return {
        _id: c._id,
        id: c._id ? c._id.toString() : undefined,
        userId: commenterId,
        username: c.username,
        userAvatar: userAvatarMap.get(commenterId) || '',
        text: c.text,
        createdAt: c.createdAt,
      };
    }),
    commentsCount: comments.length,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

async function buildUserMapsForPosts(posts) {
  const userIds = new Set();
  for (const post of posts) {
    if (post.userId) userIds.add(post.userId.toString());
    if (Array.isArray(post.comments)) {
      for (const comment of post.comments) {
        if (comment.userId) userIds.add(comment.userId.toString());
      }
    }
  }

  const avatarMap = new Map();
  const metaMap = new Map();

  if (userIds.size === 0) return { avatarMap, metaMap };

  const users = await User.find({ _id: { $in: Array.from(userIds) } })
    .select('_id username avatar location role')
    .lean();

  for (const user of users) {
    const id = user._id.toString();
    avatarMap.set(id, user.avatar || '');
    metaMap.set(id, {
      username: user.username,
      location: user.location || '',
      role: user.role || '',
    });
  }

  return { avatarMap, metaMap };
}

async function createPost(req, res, next) {
  let uploadedPublicId = '';
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const tags = parseTags(req.body.tags);
    const hasFile = Boolean(req.file);

    if (!text && !hasFile) {
      return res.status(400).json({
        success: false,
        message: 'Please provide post text, an image, or both.',
      });
    }

    if (text.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Post text cannot exceed 1000 characters.',
      });
    }

    let imageUrl = '';
    if (hasFile) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'socially-posts', {
        mimetype: req.file.mimetype,
        baseUrl,
      });
      imageUrl = uploadResult.url;
      uploadedPublicId = uploadResult.publicId;
    }

    const post = await Post.create({
      userId: req.user._id,
      username: req.user.username,
      text,
      image: imageUrl,
      imagePublicId: uploadedPublicId,
      tags,
      likes: [],
      comments: [],
    });

    const avatarMap = new Map([[req.user._id.toString(), req.user.avatar || '']]);
    const metaMap = new Map([
      [
        req.user._id.toString(),
        { location: req.user.location || '', role: req.user.role || '' },
      ],
    ]);

    return res.status(201).json({
      success: true,
      message: 'Post created successfully.',
      post: serializePost(post.toObject(), req.user._id.toString(), avatarMap, metaMap),
    });
  } catch (err) {
    if (uploadedPublicId) {
      await deleteFromCloudinary(uploadedPublicId);
    }
    next(err);
  }
}

async function getFeed(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    const tagParam = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';
    const searchParam = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const typeParam = typeof req.query.type === 'string' ? req.query.type.trim() : '';

    if (tagParam && tagParam !== 'All') {
      const normalizedTag = tagParam.startsWith('#') ? tagParam : `#${tagParam}`;
      filter.tags = normalizedTag;
    }

    if (typeParam === 'photos') {
      filter.image = { $ne: '' };
    }

    if (searchParam) {
      const escaped = searchParam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ text: regex }, { username: regex }, { tags: regex }];
    }

    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Post.countDocuments(filter),
    ]);

    const { avatarMap, metaMap } = await buildUserMapsForPosts(posts);
    const currentUserId = req.user ? req.user._id.toString() : null;

    const serialized = posts.map((post) =>
      serializePost(post, currentUserId, avatarMap, metaMap)
    );

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      posts: serialized,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function toggleLike(req, res, next) {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const userId = req.user._id;
    const username = req.user.username;

    // First verify the post exists
    const existing = await Post.findById(postId).select('_id likes').lean();
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const alreadyLiked = existing.likes.some(
      (like) => like.userId.toString() === userId.toString()
    );

    let updatedPost;
    let isLikedByMe;

    if (alreadyLiked) {
      updatedPost = await Post.findByIdAndUpdate(
        postId,
        { $pull: { likes: { userId } } },
        { new: true }
      )
        .select('likes')
        .lean();
      isLikedByMe = false;
    } else {
      // Guard against race-condition duplicate likes
      updatedPost = await Post.findOneAndUpdate(
        { _id: postId, 'likes.userId': { $ne: userId } },
        { $push: { likes: { userId, username } } },
        { new: true }
      )
        .select('likes')
        .lean();

      if (!updatedPost) {
        // Concurrent request already added the like
        updatedPost = await Post.findById(postId).select('likes').lean();
      }
      isLikedByMe = true;
    }

    const likes = (updatedPost?.likes || []).map((l) => ({
      userId: l.userId.toString(),
      username: l.username,
    }));

    return res.status(200).json({
      success: true,
      postId,
      isLikedByMe,
      likesCount: likes.length,
      likes,
    });
  } catch (err) {
    next(err);
  }
}

async function addComment(req, res, next) {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot be empty.',
      });
    }

    if (text.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot exceed 500 characters.',
      });
    }

    const commentData = {
      userId: req.user._id,
      username: req.user.username,
      text,
      createdAt: new Date(),
    };

    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $push: { comments: commentData } },
      { new: true, runValidators: true }
    )
      .select('comments')
      .lean();

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const savedComment = updatedPost.comments[updatedPost.comments.length - 1];

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      comment: {
        _id: savedComment._id,
        id: savedComment._id.toString(),
        userId: savedComment.userId.toString(),
        username: savedComment.username,
        userAvatar: req.user.avatar || '',
        text: savedComment.text,
        createdAt: savedComment.createdAt,
      },
      commentsCount: updatedPost.comments.length,
    });
  } catch (err) {
    next(err);
  }
}

async function getComments(req, res, next) {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const post = await Post.findById(postId).select('comments').lean();
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    const commenterIds = Array.from(
      new Set((post.comments || []).map((c) => c.userId.toString()))
    );
    const users = commenterIds.length
      ? await User.find({ _id: { $in: commenterIds } }).select('_id avatar').lean()
      : [];
    const avatarMap = new Map(users.map((u) => [u._id.toString(), u.avatar || '']));

    const comments = (post.comments || []).map((c) => ({
      _id: c._id,
      id: c._id.toString(),
      userId: c.userId.toString(),
      username: c.username,
      userAvatar: avatarMap.get(c.userId.toString()) || '',
      text: c.text,
      createdAt: c.createdAt,
    }));

    return res.status(200).json({
      success: true,
      comments,
      commentsCount: comments.length,
    });
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID.',
      });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this post.',
      });
    }

    const publicId = post.imagePublicId;
    await post.deleteOne();

    if (publicId) {
      await deleteFromCloudinary(publicId);
    }

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully.',
      postId,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  serializePost,
  buildUserMapsForPosts,
  createPost,
  getFeed,
  toggleLike,
  addComment,
  getComments,
  deletePost,
};
