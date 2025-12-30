const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'admin',
        bio: 'Full-stack developer and tech enthusiast',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        role: 'moderator',
        bio: 'Content creator and digital marketer',
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: 'password123',
        role: 'user',
        bio: 'Software engineer passionate about clean code',
      },
      {
        name: 'Alice Brown',
        email: 'alice@example.com',
        password: 'password123',
        role: 'user',
        bio: 'UI/UX designer with a love for minimalism',
      },
    ]);

    console.log('Created users:', users.length);

    // Create posts
    const posts = await Post.create([
      {
        title: 'Getting Started with Node.js',
        content: 'Node.js is a powerful JavaScript runtime built on Chrome\'s V8 JavaScript engine. In this comprehensive guide, we\'ll explore the fundamentals of Node.js development, from setting up your environment to building your first server. We\'ll cover modules, npm packages, asynchronous programming, and best practices for building scalable applications.',
        author: users[0]._id,
        category: 'technology',
        status: 'published',
        tags: ['nodejs', 'javascript', 'backend'],
      },
      {
        title: 'The Future of Web Development',
        content: 'Web development is constantly evolving, with new frameworks, tools, and methodologies emerging regularly. In this article, we\'ll discuss the current trends shaping the industry, including serverless architecture, JAMstack, progressive web apps, and the rise of AI-powered development tools. We\'ll also explore what the next decade might hold for web developers.',
        author: users[1]._id,
        category: 'technology',
        status: 'published',
        tags: ['webdev', 'trends', 'future'],
      },
      {
        title: 'Building Scalable APIs with Express.js',
        content: 'Express.js is the most popular web framework for Node.js, known for its simplicity and flexibility. This tutorial will guide you through building a robust, scalable API using Express.js. We\'ll cover routing, middleware, error handling, authentication, testing, and deployment strategies.',
        author: users[2]._id,
        category: 'technology',
        status: 'published',
        tags: ['expressjs', 'api', 'nodejs'],
      },
      {
        title: 'Design Principles for Modern Web Apps',
        content: 'Good design is crucial for user engagement and business success. In this article, we\'ll explore fundamental design principles that every web developer should understand. From color theory and typography to user experience and accessibility, we\'ll cover the essential elements that make web applications both beautiful and functional.',
        author: users[3]._id,
        category: 'education',
        status: 'published',
        tags: ['design', 'ux', 'ui'],
      },
      {
        title: 'Draft: Advanced React Patterns',
        content: 'This is a draft post about advanced React patterns including render props, higher-order components, and custom hooks.',
        author: users[0]._id,
        category: 'technology',
        status: 'draft',
        tags: ['react', 'patterns', 'advanced'],
      },
    ]);

    console.log('Created posts:', posts.length);

    // Create comments
    const comments = await Comment.create([
      {
        content: 'Great article! Very helpful for beginners.',
        author: users[1]._id,
        post: posts[0]._id,
      },
      {
        content: 'Thanks for sharing this. The examples are really clear.',
        author: users[2]._id,
        post: posts[0]._id,
      },
      {
        content: 'I love the insights about serverless architecture. Do you have any recommendations for getting started?',
        author: users[3]._id,
        post: posts[1]._id,
      },
      {
        content: 'The middleware section was particularly useful. Could you elaborate on custom middleware?',
        author: users[0]._id,
        post: posts[2]._id,
      },
      {
        content: 'Excellent points about accessibility. More developers need to prioritize this.',
        author: users[1]._id,
        post: posts[3]._id,
      },
    ]);

    console.log('Created comments:', comments.length);

    // Add some likes to posts
    await posts[0].toggleLike(users[1]._id);
    await posts[0].toggleLike(users[2]._id);
    await posts[0].toggleLike(users[3]._id);

    await posts[1].toggleLike(users[0]._id);
    await posts[1].toggleLike(users[2]._id);

    await posts[2].toggleLike(users[1]._id);
    await posts[2].toggleLike(users[3]._id);

    console.log('Added likes to posts');

    // Add some likes to comments
    await comments[0].toggleLike(users[0]._id);
    await comments[0].toggleLike(users[2]._id);

    await comments[2].toggleLike(users[0]._id);
    await comments[2].toggleLike(users[1]._id);

    console.log('Added likes to comments');

    console.log('Seed data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();