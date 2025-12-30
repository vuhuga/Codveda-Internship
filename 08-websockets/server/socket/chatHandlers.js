const chatHandlers = (io, socket, { connectedUsers, chatRooms, typingUsers }) => {
  
  // User joins the chat
  socket.on('join_chat', (userData) => {
    const user = {
      id: userData.id || socket.id,
      username: userData.username,
      socketId: socket.id,
      joinedAt: new Date().toISOString()
    };
    
    connectedUsers.set(socket.id, user);
    
    // Notify others that user is online
    socket.broadcast.emit('user_online', {
      userId: user.id,
      username: user.username
    });
    
    // Send welcome message to user
    socket.emit('chat_message', {
      id: Date.now(),
      type: 'system',
      message: `Welcome to the chat, ${user.username}!`,
      timestamp: new Date().toISOString()
    });
    
    // Notify user about online users
    const onlineUsers = Array.from(connectedUsers.values()).map(u => ({
      id: u.id,
      username: u.username
    }));
    
    socket.emit('online_users', onlineUsers);
    io.emit('online_users_count', connectedUsers.size);
    
    console.log(`${user.username} joined the chat`);
  });

  // User joins a specific room
  socket.on('join_room', (roomData) => {
    const { roomId, roomName } = roomData;
    const user = connectedUsers.get(socket.id);
    
    if (!user) return;
    
    // Leave previous rooms
    socket.rooms.forEach(room => {
      if (room !== socket.id) {
        socket.leave(room);
      }
    });
    
    // Join new room
    socket.join(roomId);
    
    // Create or update room
    if (!chatRooms.has(roomId)) {
      chatRooms.set(roomId, {
        id: roomId,
        name: roomName || `Room ${roomId}`,
        users: [],
        messages: [],
        createdAt: new Date().toISOString()
      });
    }
    
    const room = chatRooms.get(roomId);
    
    // Add user to room if not already there
    if (!room.users.find(u => u.id === user.id)) {
      room.users.push(user);
    }
    
    // Notify room about new user
    socket.to(roomId).emit('user_joined_room', {
      user: {
        id: user.id,
        username: user.username
      },
      roomId,
      roomName: room.name
    });
    
    // Send room info to user
    socket.emit('room_joined', {
      roomId,
      roomName: room.name,
      users: room.users.map(u => ({ id: u.id, username: u.username })),
      messages: room.messages.slice(-50) // Send last 50 messages
    });
    
    console.log(`${user.username} joined room: ${room.name}`);
  });

  // User leaves a room
  socket.on('leave_room', (roomId) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    
    socket.leave(roomId);
    
    const room = chatRooms.get(roomId);
    if (room) {
      room.users = room.users.filter(u => u.id !== user.id);
      
      // Notify room about user leaving
      socket.to(roomId).emit('user_left_room', {
        user: {
          id: user.id,
          username: user.username
        },
        roomId
      });
      
      // Remove room if empty
      if (room.users.length === 0) {
        chatRooms.delete(roomId);
      }
    }
    
    console.log(`${user.username} left room: ${roomId}`);
  });

  // Handle chat messages
  socket.on('send_message', (messageData) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    
    const message = {
      id: Date.now() + Math.random(),
      userId: user.id,
      username: user.username,
      message: messageData.message,
      roomId: messageData.roomId || 'general',
      timestamp: new Date().toISOString(),
      type: 'user'
    };
    
    // Save message to room
    const roomId = message.roomId;
    if (chatRooms.has(roomId)) {
      const room = chatRooms.get(roomId);
      room.messages.push(message);
      
      // Keep only last 100 messages
      if (room.messages.length > 100) {
        room.messages = room.messages.slice(-100);
      }
    }
    
    // Send message to room or broadcast to all
    if (roomId && roomId !== 'general') {
      io.to(roomId).emit('chat_message', message);
    } else {
      io.emit('chat_message', message);
    }
    
    console.log(`Message from ${user.username}: ${message.message}`);
  });

  // Handle private messages
  socket.on('send_private_message', (messageData) => {
    const sender = connectedUsers.get(socket.id);
    if (!sender) return;
    
    const { recipientId, message } = messageData;
    
    // Find recipient socket
    const recipientSocket = Array.from(connectedUsers.entries())
      .find(([socketId, user]) => user.id === recipientId);
    
    if (recipientSocket) {
      const privateMessage = {
        id: Date.now() + Math.random(),
        senderId: sender.id,
        senderUsername: sender.username,
        recipientId,
        message,
        timestamp: new Date().toISOString(),
        type: 'private'
      };
      
      // Send to recipient
      io.to(recipientSocket[0]).emit('private_message', privateMessage);
      
      // Send confirmation to sender
      socket.emit('private_message_sent', privateMessage);
      
      console.log(`Private message from ${sender.username} to ${recipientId}`);
    } else {
      socket.emit('error', { message: 'Recipient not found or offline' });
    }
  });

  // Handle typing indicators
  socket.on('typing_start', (data) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    
    const { roomId } = data;
    typingUsers.set(socket.id, { user, roomId, timestamp: Date.now() });
    
    // Notify others in the room
    if (roomId && roomId !== 'general') {
      socket.to(roomId).emit('user_typing', {
        userId: user.id,
        username: user.username,
        roomId
      });
    } else {
      socket.broadcast.emit('user_typing', {
        userId: user.id,
        username: user.username
      });
    }
  });

  socket.on('typing_stop', (data) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    
    const { roomId } = data;
    typingUsers.delete(socket.id);
    
    // Notify others in the room
    if (roomId && roomId !== 'general') {
      socket.to(roomId).emit('user_stopped_typing', {
        userId: user.id,
        username: user.username,
        roomId
      });
    } else {
      socket.broadcast.emit('user_stopped_typing', {
        userId: user.id,
        username: user.username
      });
    }
  });

  // Clean up typing indicators periodically
  setInterval(() => {
    const now = Date.now();
    for (const [socketId, typingData] of typingUsers.entries()) {
      if (now - typingData.timestamp > 3000) { // 3 seconds timeout
        typingUsers.delete(socketId);
        
        const { user, roomId } = typingData;
        if (roomId && roomId !== 'general') {
          socket.to(roomId).emit('user_stopped_typing', {
            userId: user.id,
            username: user.username,
            roomId
          });
        } else {
          socket.broadcast.emit('user_stopped_typing', {
            userId: user.id,
            username: user.username
          });
        }
      }
    }
  }, 1000);
};

module.exports = chatHandlers;