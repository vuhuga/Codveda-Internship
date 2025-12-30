import React, { useState, useEffect } from 'react';

const Notification = ({ message, type = 'info', duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Allow fade out animation
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getNotificationClass = () => {
    const baseClass = 'notification';
    const typeClass = type === 'error' ? 'error' : type === 'success' ? 'success' : 'info';
    const visibilityClass = isVisible ? 'visible' : 'hidden';
    return `${baseClass} ${typeClass} ${visibilityClass}`;
  };

  return (
    <div className={getNotificationClass()}>
      {message}
      <button 
        className="notification-close"
        onClick={() => {
          setIsVisible(false);
          setTimeout(onClose, 300);
        }}
      >
        ×
      </button>
    </div>
  );
};

export default Notification;