const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const chatHandlers = require('./socket/chatHandlers');
const notificationHandlers = require('./socket/notificationHandlers');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Store connected users and rooms
const connectedUsers = new Map();
const chatRooms = new Map();
const typingUsers = new Map();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Initialize handlers
  chatHandlers(io, socket, { connectedUsers, chatRooms, typingUsers });
  notificationHandlers(io, socket, { connectedUsers });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Remove user from connected users
    const user = connectedUsers.get(socket.id);
    if (user) {
      // Notify others that user went offline
      socket.broadcast.emit('user_offline', {
        userId: user.id,
        username: user.username
      });
      
      // Remove from typing users
      typingUsers.delete(socket.id);
      
      // Remove from connected users
      connectedUsers.delete(socket.id);
      
      // Update online users count
      io.emit('online_users_count', connectedUsers.size);
    }
  });
});

// REST API endpoints
app.get('/api/health', (req, res) => {
  res.json({
    message: 'WebSocket server is running',
    connectedUsers: connectedUsers.size,
    activeRooms: chatRooms.size,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/rooms', (req, res) => {
  const rooms = Array.from(chatRooms.entries()).map(([roomId, room]) => ({
    id: roomId,
    name: room.name,
    users: room.users.length,
    createdAt: room.createdAt
  }));
  
  res.json({ rooms });
});

app.get('/api/users/online', (req, res) => {
  const users = Array.from(connectedUsers.values()).map(user => ({
    id: user.id,
    username: user.username,
    joinedAt: user.joinedAt
  }));
  
  res.json({ users, count: users.length });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

server.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`);
});