const notificationHandlers = (io, socket, { connectedUsers }) => {
  
  // Send notification to specific user
  socket.on('send_notification', (notificationData) => {
    const sender = connectedUsers.get(socket.id);
    if (!sender) return;
    
    const { recipientId, title, message, type = 'info' } = notificationData;
    
    // Find recipient socket
    const recipientSocket = Array.from(connectedUsers.entries())
      .find(([socketId, user]) => user.id === recipientId);
    
    if (recipientSocket) {
      const notification = {
        id: Date.now() + Math.random(),
        senderId: sender.id,
        senderUsername: sender.username,
        title,
        message,
        type, // 'info', 'success', 'warning', 'error'
        timestamp: new Date().toISOString(),
        read: false
      };
      
      // Send to recipient
      io.to(recipientSocket[0]).emit('notification', notification);
      
      // Send confirmation to sender
      socket.emit('notification_sent', {
        recipientId,
        notificationId: notification.id
      });
      
      console.log(`Notification sent from ${sender.username} to ${recipientId}`);
    } else {
      socket.emit('error', { message: 'Recipient not found or offline' });
    }
  });

  // Broadcast notification to all users
  socket.on('broadcast_notification', (notificationData) => {
    const sender = connectedUsers.get(socket.id);
    if (!sender) return;
    
    const { title, message, type = 'info' } = notificationData;
    
    const notification = {
      id: Date.now() + Math.random(),
      senderId: sender.id,
      senderUsername: sender.username,
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      broadcast: true
    };
    
    // Send to all connected users except sender
    socket.broadcast.emit('notification', notification);
    
    console.log(`Broadcast notification from ${sender.username}: ${title}`);
  });

  // Send notification to room
  socket.on('send_room_notification', (notificationData) => {
    const sender = connectedUsers.get(socket.id);
    if (!sender) return;
    
    const { roomId, title, message, type = 'info' } = notificationData;
    
    const notification = {
      id: Date.now() + Math.random(),
      senderId: sender.id,
      senderUsername: sender.username,
      roomId,
      title,
      message,
      type,
      timestamp: new Date().toISOString()
    };
    
    // Send to all users in the room except sender
    socket.to(roomId).emit('notification', notification);
    
    console.log(`Room notification from ${sender.username} to room ${roomId}: ${title}`);
  });

  // Mark notification as read
  socket.on('mark_notification_read', (notificationId) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    
    // In a real app, you'd update this in a database
    socket.emit('notification_read', { notificationId });
    
    console.log(`Notification ${notificationId} marked as read by ${user.username}`);
  });

  // Get user's notification count (in a real app, this would query a database)
  socket.on('get_notification_count', () => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    
    // Mock notification count
    const unreadCount = Math.floor(Math.random() * 5);
    
    socket.emit('notification_count', { unreadCount });
  });

  // System notifications
  const sendSystemNotification = (type, message) => {
    const notification = {
      id: Date.now() + Math.random(),
      type: 'system',
      title: 'System Notification',
      message,
      timestamp: new Date().toISOString(),
      system: true
    };
    
    io.emit('notification', notification);
  };

  // Example: Send system notification when server starts
  socket.on('connect', () => {
    setTimeout(() => {
      socket.emit('notification', {
        id: Date.now(),
        type: 'success',
        title: 'Welcome!',
        message: 'You are now connected to the real-time chat system.',
        timestamp: new Date().toISOString(),
        system: true
      });
    }, 1000);
  });

  // Heartbeat for connection monitoring
  socket.on('heartbeat', () => {
    socket.emit('heartbeat_response', {
      timestamp: new Date().toISOString(),
      serverTime: Date.now()
    });
  });
};

module.exports = notificationHandlers;