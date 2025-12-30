const express = require('express');
const Post = require('../models/Post');

const router = express.Router();

// GET /api/posts - Get all posts
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, status = 'published', search } = req.query;
    const query = { status };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const posts = await Post.find(query)
      .populate('author', 'name email avatar')
      .populate('commentCount')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ publishedAt: -1 });

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/posts/:id - Get post by ID
router.get('/:id', async (req, res, next) => {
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

    // Increment views
    await post.incrementViews();

    res.json(post);
  } catch (error) {
    next(error);
  }
});

// POST /api/posts - Create new post
router.post('/', async (req, res, next) => {
  try {
    const post = new Post(req.body);
    await post.save();
    
    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name email avatar');

    res.status(201).json(populatedPost);
  } catch (error) {
    next(error);
  }
});

// PUT /api/posts/:id - Update post
router.put('/:id', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('author', 'name email avatar');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/posts/:id - Delete post
router.delete('/:id', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// POST /api/posts/:id/like - Toggle like on post
router.post('/:id/like', async (req, res, next) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await post.toggleLike(userId);
    
    res.json({
      message: 'Like toggled successfully',
      likeCount: post.likeCount,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/posts/category/:category - Get posts by category
router.get('/category/:category', async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { category } = req.params;

    const posts = await Post.findByCategory(category)
      .populate('author', 'name email avatar')
      .populate('commentCount')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Post.countDocuments({ category, status: 'published' });

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      category,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;