const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createContext = async ({ req }) => {
  let user = null;
  
  if (req && req.headers.authorization) {
    const token = req.headers.authorization.replace('Bearer ', '');
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      user = await User.findById(decoded.userId);
    } catch (error) {
      // Token is invalid or expired
      console.log('Invalid token:', error.message);
    }
  }
  
  return {
    user,
    isAuthenticated: !!user,
  };
};

module.exports = { createContext };