import React, { useState } from 'react';
import { useSocket } from './hooks/useSocket';
import LoginForm from './components/LoginForm';
import Chat from './components/Chat';
import Sidebar from './components/Sidebar';
import NotificationContainer from './components/NotificationContainer';

function App() {
  const [username, setUsername] = useState('');
  const socketData = useSocket(username);

  const handleLogin = (name) => {
    setUsername(name);
  };

  if (!username) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Sidebar 
        username={username}
        onlineUsers={socketData.onlineUsers}
        currentRoom={socketData.currentRoom}
        onJoinRoom={socketData.joinRoom}
        onSendPrivateMessage={socketData.sendPrivateMessage}
        connected={socketData.connected}
      />
      
      <Chat 
        username={username}
        messages={socketData.messages}
        typingUsers={socketData.typingUsers}
        currentRoom={socketData.currentRoom}
        onSendMessage={socketData.sendMessage}
        onStartTyping={socketData.startTyping}
        onStopTyping={socketData.stopTyping}
        connected={socketData.connected}
      />
      
      <NotificationContainer 
        notifications={socketData.notifications}
        onRemoveNotification={socketData.removeNotification}
      />
    </div>
  );
}

export default App;