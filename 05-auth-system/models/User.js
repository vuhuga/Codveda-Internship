const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const usersFile = path.join(__dirname, '../data/users.json');

class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || 'user';
    this.createdAt = data.createdAt || new Date().toISOString();
    this.refreshTokens = data.refreshTokens || [];
  }

  // Read users from file
  static async readUsers() {
    try {
      const data = await fs.readFile(usersFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  // Write users to file
  static async writeUsers(users) {
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2));
  }

  // Find user by email
  static async findByEmail(email) {
    const users = await this.readUsers();
    const userData = users.find(u => u.email === email);
    return userData ? new User(userData) : null;
  }

  // Find user by ID
  static async findById(id) {
    const users = await this.readUsers();
    const userData = users.find(u => u.id === id);
    return userData ? new User(userData) : null;
  }

  // Create new user
  static async create(userData) {
    const users = await this.readUsers();
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === userData.email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    const newUser = new User({
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'user',
    });

    users.push(newUser);
    await this.writeUsers(users);

    return newUser;
  }

  // Update user
  async update(updateData) {
    const users = await User.readUsers();
    const userIndex = users.findIndex(u => u.id === this.id);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    // Update fields
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        this[key] = updateData[key];
        users[userIndex][key] = updateData[key];
      }
    });

    await User.writeUsers(users);
    return this;
  }

  // Compare password
  async comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  }

  // Add refresh token
  async addRefreshToken(token) {
    this.refreshTokens.push(token);
    await this.update({ refreshTokens: this.refreshTokens });
  }

  // Remove refresh token
  async removeRefreshToken(token) {
    this.refreshTokens = this.refreshTokens.filter(t => t !== token);
    await this.update({ refreshTokens: this.refreshTokens });
  }

  // Remove all refresh tokens
  async removeAllRefreshTokens() {
    this.refreshTokens = [];
    await this.update({ refreshTokens: [] });
  }

  // Convert to JSON (exclude password)
  toJSON() {
    const { password, refreshTokens, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
}

module.exports = User;