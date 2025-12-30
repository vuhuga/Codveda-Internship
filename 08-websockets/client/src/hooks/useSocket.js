import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:3004';

export const useSocket = (username) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [currentRoom, setCurrentRoom] = useState('general');
  const [rooms, setRooms] = useState([]);

  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!username) return;

    // Initialize socket connection
    const newSocket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
    });

    setSocket(newSocket);

    // Connection events
    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
      
      // Join chat with username
      newSocket.emit('join_chat', {
        id: Date.now(),
        username: username,
      });
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    // Chat events
    newSocket.on('chat_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('private_message', (message) => {
      setMessages(prev => [...prev, { ...message, isPrivate: true }]);
    });

    // User events
    newSocket.on('online_users', (users) => {
      setOnlineUsers(users);
    });

    newSocket.on('online_users_count', (count) => {
      console.log(`Online users: ${count}`);
    });

    newSocket.on('user_online', (user) => {
      setOnlineUsers(prev => {
        const exists = prev.find(u => u.id === user.userId);
        if (!exists) {
          return [...prev, { id: user.userId, username: user.username }];
        }
        return prev;
      });
      
      // Add system message
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        message: `${user.username} joined the chat`,
        timestamp: new Date().toISOString()
      }]);
    });

    newSocket.on('user_offline', (user) => {
      setOnlineUsers(prev => prev.filter(u => u.id !== user.userId));
      
      // Add system message
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        message: `${user.username} left the chat`,
        timestamp: new Date().toISOString()
      }]);
    });

    // Typing events
    newSocket.on('user_typing', (data) => {
      setTypingUsers(prev => {
        const exists = prev.find(u => u.userId === data.userId);
        if (!exists) {
          return [...prev, data];
        }
        return prev;
      });
    });

    newSocket.on('user_stopped_typing', (data) => {
      setTypingUsers(prev => prev.filter(u => u.userId !== data.userId));
    });

    // Room events
    newSocket.on('room_joined', (roomData) => {
      setCurrentRoom(roomData.roomId);
      setMessages(roomData.messages || []);
    });

    newSocket.on('user_joined_room', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        message: `${data.user.username} joined the room`,
        timestamp: new Date().toISOString()
      }]);
    });

    newSocket.on('user_left_room', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        message: `${data.user.username} left the room`,
        timestamp: new Date().toISOString()
      }]);
    });

    // Notification events
    newSocket.on('notification', (notification) => {
      setNotifications(prev => [notification, ...prev]);
      
      // Auto-remove notification after 5 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 5000);
    });

    // Error handling
    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      setNotifications(prev => [{
        id: Date.now(),
        type: 'error',
        title: 'Error',
        message: error.message,
        timestamp: new Date().toISOString()
      }, ...prev]);
    });

    return () => {
      newSocket.close();
    };
  }, [username]);

  // Socket methods
  const sendMessage = (message, roomId = currentRoom) => {
    if (socket && message.trim()) {
      socket.emit('send_message', {
        message: message.trim(),
        roomId
      });
    }
  };

  const sendPrivateMessage = (recipientId, message) => {
    if (socket && message.trim()) {
      socket.emit('send_private_message', {
        recipientId,
        message: message.trim()
      });
    }
  };

  const joinRoom = (roomId, roomName) => {
    if (socket) {
      socket.emit('join_room', { roomId, roomName });
    }
  };

  const leaveRoom = (roomId) => {
    if (socket) {
      socket.emit('leave_room', roomId);
    }
  };

  const startTyping = (roomId = currentRoom) => {
    if (socket) {
      socket.emit('typing_start', { roomId });
    }
  };

  const stopTyping = (roomId = currentRoom) => {
    if (socket) {
      socket.emit('typing_stop', { roomId });
    }
  };

  const sendNotification = (recipientId, title, message, type = 'info') => {
    if (socket) {
      socket.emit('send_notification', {
        recipientId,
        title,
        message,
        type
      });
    }
  };

  const broadcastNotification = (title, message, type = 'info') => {
    if (socket) {
      socket.emit('broadcast_notification', {
        title,
        message,
        type
      });
    }
  };

  const removeNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  return {
    socket,
    connected,
    messages,
    onlineUsers,
    notifications,
    typingUsers,
    currentRoom,
    rooms,
    sendMessage,
    sendPrivateMessage,
    joinRoom,
    leaveRoom,
    startTyping,
    stopTyping,
    sendNotification,
    broadcastNotification,
    removeNotification,
  };
};