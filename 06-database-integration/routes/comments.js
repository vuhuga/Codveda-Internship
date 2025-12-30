const express = require('express');
const Comment = require('../models/Comment');

const router = express.Router();

// GET /api/comments - Get all comments (with optional post filter)
router.get('/', async (req, res, next) => {
  try {
    const { postId, page = 1, limit = 20 } = req.query;
    let query = {};

    if (postId) {
      const comments = await Comment.findByPost(postId);
      return res.json({ comments });
    }

    const comments = await Comment.find(query)
      .populate('author', 'name avatar')
      .populate('post', 'title')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Comment.countDocuments(query);

    res.json({
      comments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/comments/:id - Get comment by ID
router.get('/:id', async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate('author', 'name avatar')
      .populate('post', 'title')
      .populate({
        path: 'replies',
        populate: {
          path: 'author',
          select: 'name avatar',
        },
      });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.json(comment);
  } catch (error) {
    next(error);
  }
});

// POST /api/comments - Create new comment
router.post('/', async (req, res, next) => {
  try {
    const comment = new Comment(req.body);
    await comment.save();
    
    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'name avatar')
      .populate('post', 'title');

    res.status(201).json(populatedComment);
  } catch (error) {
    next(error);
  }
});

// PUT /api/comments/:id - Update comment
router.put('/:id', async (req, res, next) => {
  try {
    const { content } = req.body;
    
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { content },
      { new: true, runValidators: true }
    ).populate('author', 'name avatar');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.json(comment);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/comments/:id - Delete comment
router.delete('/:id', async (req, res, next) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Also delete all replies to this comment
    await Comment.deleteMany({ parentComment: req.params.id });

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// POST /api/comments/:id/like - Toggle like on comment
router.post('/:id/like', async (req, res, next) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await comment.toggleLike(userId);
    
    res.json({
      message: 'Like toggled successfully',
      likeCount: comment.likeCount,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/comments/:id/reply - Reply to a comment
router.post('/:id/reply', async (req, res, next) => {
  try {
    const parentComment = await Comment.findById(req.params.id);
    
    if (!parentComment) {
      return res.status(404).json({ message: 'Parent comment not found' });
    }

    const reply = new Comment({
      ...req.body,
      parentComment: req.params.id,
      post: parentComment.post,
    });

    await reply.save();
    
    const populatedReply = await Comment.findById(reply._id)
      .populate('author', 'name avatar');

    res.status(201).json(populatedReply);
  } catch (error) {
    next(error);
  }
});

module.exports = router;