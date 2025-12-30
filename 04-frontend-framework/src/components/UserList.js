import React from 'react';
import UserCard from './UserCard';

const UserList = ({ users, loading, onEdit, onDelete }) => {
  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  if (users.length === 0) {
    return (
      <div className="no-users">
        <p>No users found. Add some users to get started!</p>
      </div>
    );
  }

  return (
    <div className="users-grid">
      {users.map(user => (
        <UserCard
          key={user.id}
          user={user}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default UserList;