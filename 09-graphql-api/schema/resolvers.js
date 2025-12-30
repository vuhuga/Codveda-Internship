const { AuthenticationError, ForbiddenError, UserInputError } = require('apollo-server-express');
const { PubSub, withFilter } = require('graphql-subscriptions');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const pubsub = new PubSub();

// Subscription event names
const POST_ADDED = 'POST_ADDED';
const POST_UPDATED = 'POST_UPDATED';
const POST_DELETED = 'POST_DELETED';
const POST_LIKED = 'POST_LIKED';
const COMMENT_ADDED = 'COMMENT_ADDED';
const COMMENT_UPDATED = 'COMMENT_UPDATED';
const COMMENT_DELETED = 'COMMENT_DELETED';
const USER_ONLINE = 'USER_ONLINE';
const USER_OFFLINE = 'USER_OFFLINE';

const resolvers = {
  DateTime: require('graphql-scalars').DateTimeResolver,

  Query: {
    // User queries
    me: async (_, __, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      return user;
    },

    users: async (_, { limit = 10, offset = 0, search, role }) => {
      const query = {};
      
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      
      if (role) {
        query.role = role.toLowerCase();
      }

      return User.find(query)
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    user: async (_, { id }) => {
      const user = await User.findById(id);
      if (!user) throw new UserInputError('User not found');
      return user;
    },

    // Post queries
    posts: async (_, { limit = 10, offset = 0, category, status = 'PUBLISHED', search, authorId }) => {
      const query = { status: status.toLowerCase() };
      
      if (category) {
        query.category = category.toLowerCase();
      }
      
      if (authorId) {
        query.author = authorId;
      }
      
      if (search) {
        query.$text = { $search: search };
      }

      return Post.find(query)
        .populate('author')
        .limit(limit)
        .skip(offset)
        .sort({ publishedAt: -1, createdAt: -1 });
    },

    post: async (_, { id }, { user }) => {
      const post = await Post.findById(id).populate('author');
      if (!post) throw new UserInputError('Post not found');
      
      // Only show published posts to non-authors
      if (post.status !== 'published' && (!user || post.author._id.toString() !== user._id.toString())) {
        throw new ForbiddenError('Post not accessible');
      }
      
      // Increment views (don't count author's views)
      if (!user || post.author._id.toString() !== user._id.toString()) {
        await post.incrementViews();
      }
      
      return post;
    },

    myPosts: async (_, { limit = 10, offset = 0, status }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const query = { author: user._id };
      if (status) {
        query.status = status.toLowerCase();
      }

      return Post.find(query)
        .populate('author')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    // Comment queries
    comments: async (_, { postId, limit = 20, offset = 0 }) => {
      return Comment.find({ post: postId, parentComment: null })
        .populate('author')
        .populate('replies')
        .limit(limit)
        .skip(offset)
        .sort({ createdAt: -1 });
    },

    comment: async (_, { id }) => {
      const comment = await Comment.findById(id).populate('author').populate('post');
      if (!comment) throw new UserInputError('Comment not found');
      return comment;
    },

    // Statistics
    stats: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [
        totalUsers,
        totalPosts,
        totalComments,
        publishedPosts,
        draftPosts,
        postsToday,
        commentsToday
      ] = await Promise.all([
        User.countDocuments(),
        Post.countDocuments(),
        Comment.countDocuments(),
        Post.countDocuments({ status: 'published' }),
        Post.countDocuments({ status: 'draft' }),
        Post.countDocuments({ createdAt: { $gte: today } }),
        Comment.countDocuments({ createdAt: { $gte: today } })
      ]);

      return {
        totalUsers,
        totalPosts,
        totalComments,
        publishedPosts,
        draftPosts,
        usersOnline: 0, // Would be tracked in real-time
        postsToday,
        commentsToday
      };
    }
  },

  Mutation: {
    // Authentication
    register: async (_, { input }) => {
      const { name, email, password } = input;
      
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        throw new UserInputError('User already exists with this email');
      }

      const user = new User({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password
      });

      await user.save();
      const token = user.generateToken();

      return { token, user };
    },

    login: async (_, { input }) => {
      const { email, password } = input;
      
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !user.isActive) {
        throw new AuthenticationError('Invalid credentials');
      }

      const isValid = await user.comparePassword(password);
      if (!isValid) {
        throw new AuthenticationError('Invalid credentials');
      }

      user.lastLogin = new Date();
      await user.save();

      const token = user.generateToken();
      return { token, user };
    },

    // User mutations
    updateProfile: async (_, { input }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const updatedUser = await User.findByIdAndUpdate(
        user._id,
        input,
        { new: true, runValidators: true }
      );

      return updatedUser;
    },

    // Post mutations
    createPost: async (_, { input }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const post = new Post({
        ...input,
        author: user._id,
        category: input.category.toLowerCase(),
        status: input.status ? input.status.toLowerCase() : 'draft'
      });

      await post.save();
      await post.populate('author');

      pubsub.publish(POST_ADDED, { postAdded: post });
      
      return post;
    },

    updatePost: async (_, { id, input }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const post = await Post.findById(id);
      if (!post) throw new UserInputError('Post not found');
      
      if (post.author.toString() !== user._id.toString()) {
        throw new ForbiddenError('Not authorized to update this post');
      }

      const updateData = { ...input };
      if (input.category) updateData.category = input.category.toLowerCase();
      if (input.status) updateData.status = input.status.toLowerCase();

      const updatedPost = await Post.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('author');

      pubsub.publish(POST_UPDATED, { postUpdated: updatedPost });
      
      return updatedPost;
    },

    deletePost: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const post = await Post.findById(id);
      if (!post) throw new UserInputError('Post not found');
      
      if (post.author.toString() !== user._id.toString()) {
        throw new ForbiddenError('Not authorized to delete this post');
      }

      await Post.findByIdAndDelete(id);
      await Comment.deleteMany({ post: id });

      pubsub.publish(POST_DELETED, { postDeleted: id });
      
      return true;
    },

    likePost: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const post = await Post.findById(id).populate('author');
      if (!post) throw new UserInputError('Post not found');
      
      await post.toggleLike(user._id);
      
      pubsub.publish(POST_LIKED, { postLiked: post });
      
      return post;
    },

    unlikePost: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const post = await Post.findById(id).populate('author');
      if (!post) throw new UserInputError('Post not found');
      
      await post.toggleLike(user._id);
      
      return post;
    },

    // Comment mutations
    createComment: async (_, { input }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const { content, postId, parentCommentId } = input;
      
      const post = await Post.findById(postId);
      if (!post) throw new UserInputError('Post not found');

      const comment = new Comment({
        content,
        author: user._id,
        post: postId,
        parentComment: parentCommentId || null
      });

      await comment.save();
      await comment.populate('author');

      pubsub.publish(COMMENT_ADDED, { 
        commentAdded: comment,
        postId 
      });
      
      return comment;
    },

    updateComment: async (_, { id, input }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const comment = await Comment.findById(id);
      if (!comment) throw new UserInputError('Comment not found');
      
      if (comment.author.toString() !== user._id.toString()) {
        throw new ForbiddenError('Not authorized to update this comment');
      }

      const updatedComment = await Comment.findByIdAndUpdate(
        id,
        { content: input.content },
        { new: true, runValidators: true }
      ).populate('author');

      pubsub.publish(COMMENT_UPDATED, { commentUpdated: updatedComment });
      
      return updatedComment;
    },

    deleteComment: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const comment = await Comment.findById(id);
      if (!comment) throw new UserInputError('Comment not found');
      
      if (comment.author.toString() !== user._id.toString()) {
        throw new ForbiddenError('Not authorized to delete this comment');
      }

      await Comment.findByIdAndDelete(id);
      await Comment.deleteMany({ parentComment: id });

      pubsub.publish(COMMENT_DELETED, { commentDeleted: id });
      
      return true;
    },

    likeComment: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const comment = await Comment.findById(id).populate('author');
      if (!comment) throw new UserInputError('Comment not found');
      
      await comment.toggleLike(user._id);
      
      return comment;
    },

    unlikeComment: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      
      const comment = await Comment.findById(id).populate('author');
      if (!comment) throw new UserInputError('Comment not found');
      
      await comment.toggleLike(user._id);
      
      return comment;
    }
  },

  Subscription: {
    postAdded: {
      subscribe: () => pubsub.asyncIterator([POST_ADDED])
    },

    postUpdated: {
      subscribe: () => pubsub.asyncIterator([POST_UPDATED])
    },

    postDeleted: {
      subscribe: () => pubsub.asyncIterator([POST_DELETED])
    },

    postLiked: {
      subscribe: () => pubsub.asyncIterator([POST_LIKED])
    },

    commentAdded: {
      subscribe: withFilter(
        () => pubsub.asyncIterator([COMMENT_ADDED]),
        (payload, variables) => {
          return payload.postId === variables.postId;
        }
      )
    },

    commentUpdated: {
      subscribe: () => pubsub.asyncIterator([COMMENT_UPDATED])
    },

    commentDeleted: {
      subscribe: () => pubsub.asyncIterator([COMMENT_DELETED])
    }
  },

  // Field resolvers
  User: {
    posts: async (user) => {
      return Post.find({ author: user._id, status: 'published' }).sort({ publishedAt: -1 });
    },

    postCount: async (user) => {
      return Post.countDocuments({ author: user._id, status: 'published' });
    }
  },

  Post: {
    likeCount: (post) => post.likes.length,
    
    comments: async (post) => {
      return Comment.find({ post: post._id, parentComment: null })
        .populate('author')
        .sort({ createdAt: -1 });
    },

    commentCount: async (post) => {
      return Comment.countDocuments({ post: post._id });
    }
  },

  Comment: {
    replies: async (comment) => {
      return Comment.find({ parentComment: comment._id })
        .populate('author')
        .sort({ createdAt: 1 });
    },

    replyCount: async (comment) => {
      return Comment.countDocuments({ parentComment: comment._id });
    },

    likeCount: (comment) => comment.likes.length
  }
};

module.exports = resolvers;