# Codveda Internship - Node.js Learning Journey

A comprehensive Node.js learning project covering everything from basic REST APIs to advanced full-stack applications with real-time features.

##  Project Structure

### Level 1 - Fundamentals
- **01-environment-setup** - Development environment configuration
- **02-rest-api-basic** - Basic Express.js REST API with file-based storage
- **03-frontend-vanilla** - Pure HTML/CSS/JavaScript frontend
- **04-frontend-framework** - React frontend with advanced features

### Level 2 - Intermediate Concepts
- **05-auth-system** - JWT-based authentication system
- **06-database-integration** - MongoDB integration with Mongoose

### Level 3 - Advanced Applications
- **07-fullstack-app** - Complete MERN stack application
  - `backend/` - Express.js backend with auth and database
  - `frontend/` - React frontend application
- **08-websockets** - Real-time chat application
  - `server/` - Socket.io server for real-time communication
  - `client/` - React chat client
- **09-graphql-api** - GraphQL API with Apollo Server

## 🛠 Technologies Used

- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Frontend**: React, HTML5, CSS3, JavaScript ES6+
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io, WebSockets
- **API**: REST, GraphQL, Apollo Server
- **Database**: MongoDB, File-based storage
- **Tools**: npm, nodemon, CORS

##  Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (for database projects)
- npm or yarn


2. **Install dependencies for each project**
   ```bash
   # Basic REST API
   cd 02-rest-api-basic && npm install
   
   # Authentication System
   cd ../05-auth-system && npm install
   
   # Database Integration
   cd ../06-database-integration && npm install
   
   # Full-Stack Backend
   cd ../07-fullstack-app/backend && npm install
   
   # Full-Stack Frontend
   cd ../frontend && npm install
   
   # WebSocket Server
   cd ../../08-websockets/server && npm install
   
   # WebSocket Client
   cd ../client && npm install
   
   # GraphQL API
   cd ../../09-graphql-api && npm install
   ```

3. **Start the servers**
   ```bash
   # Each project runs on different ports:
   # Port 3000 - Basic REST API
   # Port 3001 - Auth System
   # Port 3002 - Database Integration
   # Port 3003 - MERN Backend
   # Port 3004 - WebSocket Server
   # Port 3005 - GraphQL API
   ```

## 📚 Learning Path

### 1. Environment Setup
- Node.js installation and configuration
- npm package management
- Development tools setup

### 2. Basic REST API
- Express.js fundamentals
- HTTP methods (GET, POST, PUT, DELETE)
- File-based data storage
- Error handling and middleware

### 3. Frontend Development
- **Vanilla JavaScript**: DOM manipulation, fetch API
- **React Framework**: Components, hooks, state management

### 4. Authentication
- JWT implementation
- Password hashing with bcrypt
- Protected routes and middleware
- User registration and login

### 5. Database Integration
- MongoDB setup and connection
- Mongoose ODM
- Data modeling and relationships
- CRUD operations with database

### 6. Full-Stack Application
- Frontend-backend integration
- API consumption in React
- Authentication flow
- State management with Context API

### 7. Real-Time Features
- WebSocket implementation
- Socket.io for real-time communication
- Chat application development
- Event handling and broadcasting

### 8. GraphQL API
- GraphQL schema design
- Resolvers and type definitions
- Apollo Server setup
- Queries, mutations, and subscriptions

##  API Endpoints

### REST API (Port 3000)
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Authentication API (Port 3001)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/protected` - Protected route

### GraphQL API (Port 3005)
- GraphQL Playground: `http://localhost:3005/graphql`

## 🔧 Environment Variables

Create `.env` files in respective project directories:

```env
# Database projects
MONGODB_URI=mongodb://localhost:27017/your-database
JWT_SECRET=your-jwt-secret-key
PORT=3000
```

## 🚀 Deployment

Each project can be deployed independently:
- **Backend APIs**: Heroku, Railway, DigitalOcean
- **React Apps**: Netlify, Vercel, GitHub Pages
- **Database**: MongoDB Atlas





##  License

This project is for educational purposes as part of the Codveda Internship program.

##  Next Steps

- Add testing (Jest, Mocha)
- Implement CI/CD pipelines
- Add Docker containerization
- Explore microservices architecture
- Add monitoring and logging
- Implement caching strategies

---
