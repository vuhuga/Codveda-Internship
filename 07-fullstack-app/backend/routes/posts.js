const express = require('express');
const Post = require('../models/Post');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/posts - Get all posts
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, search, author } = req.query;
    const query = { status: 'published' };

    if (category) {
      query.category = category;
    }

    if (author) {
      query.author = author;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const posts = await Post.find(query)
      .populate('author', 'name email avatar')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ publishedAt: -1 });

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/posts/my - Get current user's posts
router.get('/my', authenticateToken, async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { author: req.user._id };

    if (status) {
      query.status = status;
    }

    const posts = await Post.find(query)
      .populate('author', 'name email avatar')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/posts/:id - Get post by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name email avatar bio')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'name avatar',
        },
      });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Only show published posts to non-authors
    if (post.status !== 'published' && (!req.user || post.author._id.toString() !== req.user._id.toString())) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views (don't count author's views)
    if (!req.user || post.author._id.toString() !== req.user._id.toString()) {
      await post.incrementViews();
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
});

// POST /api/posts - Create new post
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const post = new Post({
      ...req.body,
      author: req.user._id,
    });

    await post.save();
    
    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name email avatar');

    res.status(201).json(populatedPost);
  } catch (error) {
    next(error);
  }
});

// PUT /api/posts/:id - Update post
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('author', 'name email avatar');

    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/posts/:id - Delete post
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// POST /api/posts/:id/like - Toggle like on post
router.post('/:id/like', authenticateToken, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await post.toggleLike(req.user._id);
    
    res.json({
      message: 'Like toggled successfully',
      likeCount: post.likeCount,
      isLiked: post.likes.some(like => like.user.toString() === req.user._id.toString()),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;