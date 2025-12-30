import { useState, useEffect, useCallback } from 'react';
import { userAPI } from '../services/api';

export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.getUsers();
      setUsers(response.data);
    } catch (err) {
      setError('Failed to fetch users. Make sure the API server is running.');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new user
  const createUser = async (userData) => {
    try {
      setError(null);
      const response = await userAPI.createUser(userData);
      setUsers(prev => [...prev, response.data]);
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create user';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Update user
  const updateUser = async (id, userData) => {
    try {
      setError(null);
      const response = await userAPI.updateUser(id, userData);
      setUsers(prev => prev.map(user => 
        user.id === id ? response.data : user
      ));
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update user';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Delete user
  const deleteUser = async (id) => {
    try {
      setError(null);
      await userAPI.deleteUser(id);
      setUsers(prev => prev.filter(user => user.id !== id));
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete user';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Clear error
  const clearError = () => setError(null);

  // Load users on mount
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    clearError,
  };
};