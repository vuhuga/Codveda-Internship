// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const userForm = document.getElementById('userForm');
const editForm = document.getElementById('editForm');
const usersList = document.getElementById('usersList');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const editModal = document.getElementById('editModal');
const closeModal = document.querySelector('.close');

// State
let users = [];

// API Functions
async function fetchUsers() {
    try {
        showLoading(true);
        hideError();
        
        const response = await fetch(`${API_BASE_URL}/users`);
        if (!response.ok) throw new Error('Failed to fetch users');
        
        users = await response.json();
        renderUsers();
    } catch (err) {
        showError('Failed to load users. Make sure the API server is running.');
        console.error('Error fetching users:', err);
    } finally {
        showLoading(false);
    }
}

async function createUser(userData) {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });
        
        if (!response.ok) throw new Error('Failed to create user');
        
        const newUser = await response.json();
        users.push(newUser);
        renderUsers();
        userForm.reset();
        
        showSuccess('User created successfully!');
    } catch (err) {
        showError('Failed to create user');
        console.error('Error creating user:', err);
    }
}

async function updateUser(id, userData) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });
        
        if (!response.ok) throw new Error('Failed to update user');
        
        const updatedUser = await response.json();
        const index = users.findIndex(user => user.id === id);
        if (index !== -1) {
            users[index] = updatedUser;
            renderUsers();
        }
        
        hideModal();
        showSuccess('User updated successfully!');
    } catch (err) {
        showError('Failed to update user');
        console.error('Error updating user:', err);
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Failed to delete user');
        
        users = users.filter(user => user.id !== id);
        renderUsers();
        
        showSuccess('User deleted successfully!');
    } catch (err) {
        showError('Failed to delete user');
        console.error('Error deleting user:', err);
    }
}

// UI Functions
function renderUsers() {
    if (users.length === 0) {
        usersList.innerHTML = '<p class="no-users">No users found. Add some users to get started!</p>';
        return;
    }
    
    usersList.innerHTML = users.map(user => `
        <div class="user-card">
            <h3>${escapeHtml(user.name)}</h3>
            <p><strong>Email:</strong> ${escapeHtml(user.email)}</p>
            <p><strong>Created:</strong> ${new Date(user.createdAt).toLocaleDateString()}</p>
            <div class="user-actions">
                <button class="btn-edit" onclick="openEditModal(${user.id})">Edit</button>
                <button class="btn-delete" onclick="deleteUser(${user.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function openEditModal(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    document.getElementById('editId').value = user.id;
    document.getElementById('editName').value = user.name;
    document.getElementById('editEmail').value = user.email;
    
    editModal.classList.remove('hidden');
}

function hideModal() {
    editModal.classList.add('hidden');
}

function showLoading(show) {
    loading.classList.toggle('hidden', !show);
}

function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
    setTimeout(() => hideError(), 5000);
}

function hideError() {
    error.classList.add('hidden');
}

function showSuccess(message) {
    // Create temporary success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.textContent = message;
    successDiv.style.cssText = `
        background: #27ae60;
        color: white;
        padding: 15px;
        border-radius: 4px;
        margin-bottom: 20px;
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1001;
    `;
    
    document.body.appendChild(successDiv);
    setTimeout(() => {
        document.body.removeChild(successDiv);
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
userForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(userForm);
    const userData = {
        name: formData.get('name').trim(),
        email: formData.get('email').trim(),
    };
    
    if (!userData.name || !userData.email) {
        showError('Please fill in all fields');
        return;
    }
    
    createUser(userData);
});

editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(editForm);
    const userData = {
        name: formData.get('name').trim(),
        email: formData.get('email').trim(),
    };
    const userId = parseInt(document.getElementById('editId').value);
    
    if (!userData.name || !userData.email) {
        showError('Please fill in all fields');
        return;
    }
    
    updateUser(userId, userData);
});

closeModal.addEventListener('click', hideModal);

editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        hideModal();
    }
});

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();
});

// Make functions globally available for onclick handlers
window.openEditModal = openEditModal;
window.deleteUser = deleteUser;