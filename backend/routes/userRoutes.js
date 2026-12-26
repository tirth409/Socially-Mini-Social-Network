const express = require('express');
const {
  getUserProfile,
  updateMyProfile,
  listCommunityStats,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/community/stats', listCommunityStats);
router.patch('/me', protect, updateMyProfile);
router.get('/:id', optionalAuth, getUserProfile);

module.exports = router;
