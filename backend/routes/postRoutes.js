const express = require('express');
const {
  createPost,
  getFeed,
  toggleLike,
  addComment,
  getComments,
  deletePost,
} = require('../controllers/postController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getFeed);
router.post('/', protect, uploadSingleImage, createPost);
router.post('/:id/like', protect, toggleLike);
router.get('/:id/comments', getComments);
router.post('/:id/comments', protect, addComment);
router.delete('/:id', protect, deletePost);

module.exports = router;
