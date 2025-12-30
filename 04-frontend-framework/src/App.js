import React, { useState } from 'react';
import { useUsers } from './hooks/useUsers';
import UserForm from './components/UserForm';
import UserList from './components/UserList';
import Modal from './components/Modal';
import Notification from './components/Notification';

function App() {
  const { 
    users, 
    loading, 
    error, 
    createUser, 
    updateUser, 
    deleteUser, 
    clearError 
  } = useUsers();

  const [editingUser, setEditingUser] = useState(null);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
  };

  const handleCreateUser = async (userData) => {
    const result = await createUser(userData);
    if (result.success) {
      showNotification('User created successfully!', 'success');
    } else {
      showNotification(result.error, 'error');
    }
  };

  const handleUpdateUser = async (userData) => {
    const result = await updateUser(editingUser.id, userData);
    if (result.success) {
      setEditingUser(null);
      showNotification('User updated successfully!', 'success');
    } else {
      showNotification(result.error, 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    const result = await deleteUser(userId);
    if (result.success) {
      showNotification('User deleted successfully!', 'success');
    } else {
      showNotification(result.error, 'error');
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
  };

  const handleCloseModal = () => {
    setEditingUser(null);
  };

  const handleCloseNotification = () => {
    setNotification(null);
    if (error) {
      clearError();
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>User Management System</h1>
        <p>Built with React and Hooks</p>
      </header>

      <main>
        {/* Add User Form */}
        <section className="form-section">
          <h2>Add New User</h2>
          <UserForm onSubmit={handleCreateUser} />
        </section>

        {/* Users List */}
        <section className="users-section">
          <h2>Users List ({users.length})</h2>
          <UserList
            users={users}
            loading={loading}
            onEdit={handleEditUser}
            onDelete={handleDeleteUser}
          />
        </section>
      </main>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingUser}
        onClose={handleCloseModal}
        title="Edit User"
      >
        {editingUser && (
          <UserForm
            onSubmit={handleUpdateUser}
            initialData={editingUser}
            onCancel={handleCloseModal}
          />
        )}
      </Modal>

      {/* Notifications */}
      {(notification || error) && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1001
        }}>
          <Notification
            message={notification?.message || error}
            type={notification?.type || 'error'}
            onClose={handleCloseNotification}
          />
        </div>
      )}
    </div>
  );
}

export default App;