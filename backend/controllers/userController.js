const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const { serializePost, buildUserMapsForPosts } = require('./postController');

async function getUserProfile(req, res, next) {
  try {
    const userId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const posts = await Post.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .lean();

    const { avatarMap, metaMap } = await buildUserMapsForPosts(posts);
    const currentUserId = req.user ? req.user._id.toString() : null;

    const serializedPosts = posts.map((post) =>
      serializePost(post, currentUserId, avatarMap, metaMap)
    );

    const totalLikes = serializedPosts.reduce((sum, p) => sum + p.likesCount, 0);

    return res.status(200).json({
      success: true,
      user: user.toPublicObject(),
      stats: {
        totalPosts: serializedPosts.length,
        totalLikes,
      },
      posts: serializedPosts,
    });
  } catch (err) {
    next(err);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const updates = {};

    if (typeof req.body.username === 'string') {
      const cleanName = req.body.username.trim();
      if (cleanName.length < 2 || cleanName.length > 40) {
        return res.status(400).json({
          success: false,
          message: 'Username must be between 2 and 40 characters.',
        });
      }
      updates.username = cleanName;
    }

    if (typeof req.body.bio === 'string') {
      updates.bio = req.body.bio.trim().slice(0, 220);
    }
    if (typeof req.body.location === 'string') {
      updates.location = req.body.location.trim().slice(0, 80);
    }
    if (typeof req.body.website === 'string') {
      updates.website = req.body.website.trim().slice(0, 160);
    }
    if (typeof req.body.role === 'string') {
      updates.role = req.body.role.trim().slice(0, 60);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (updates.username) {
      await Promise.all([
        Post.updateMany({ userId: user._id }, { $set: { username: user.username } }),
        Post.updateMany(
          { 'comments.userId': user._id },
          { $set: { 'comments.$[elem].username': user.username } },
          { arrayFilters: [{ 'elem.userId': user._id }] }
        ),
        Post.updateMany(
          { 'likes.userId': user._id },
          { $set: { 'likes.$[elem].username': user.username } },
          { arrayFilters: [{ 'elem.userId': user._id }] }
        ),
      ]);
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function listCommunityStats(_req, res, next) {
  try {
    const [totalUsers, totalPosts, likesAgg] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Post.aggregate([
        { $project: { count: { $size: { $ifNull: ['$likes', []] } } } },
        { $group: { _id: null, totalLikes: { $sum: '$count' } } },
      ]),
    ]);

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('_id username avatar role location createdAt')
      .lean();

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalPosts,
        totalLikes: likesAgg[0]?.totalLikes || 0,
      },
      creators: recentUsers.map((u) => ({
        _id: u._id,
        id: u._id.toString(),
        username: u.username,
        avatar: u.avatar || '',
        role: u.role || 'Community Member',
        location: u.location || '',
        createdAt: u.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUserProfile,
  updateMyProfile,
  listCommunityStats,
};
