const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Protected route - requires authentication
router.get('/user-data', authenticateToken, (req, res) => {
  res.json({
    message: 'This is protected user data',
    user: req.user.toJSON(),
    timestamp: new Date().toISOString(),
  });
});

// Admin only route
router.get('/admin', authenticateToken, authorizeRoles('admin'), (req, res) => {
  res.json({
    message: 'This is admin-only data',
    user: req.user.toJSON(),
    adminData: {
      totalUsers: 'This would be fetched from database',
      systemStats: 'Admin statistics here',
    },
    timestamp: new Date().toISOString(),
  });
});

// Moderator or Admin route
router.get('/moderator', authenticateToken, authorizeRoles('moderator', 'admin'), (req, res) => {
  res.json({
    message: 'This is moderator/admin data',
    user: req.user.toJSON(),
    moderatorData: {
      pendingReports: 'Moderation queue data',
      userReports: 'User report statistics',
    },
    timestamp: new Date().toISOString(),
  });
});

// Any authenticated user
router.get('/dashboard', authenticateToken, (req, res) => {
  res.json({
    message: 'Welcome to your dashboard',
    user: req.user.toJSON(),
    dashboardData: {
      lastLogin: new Date().toISOString(),
      notifications: [],
      preferences: {},
    },
  });
});

module.exports = router;