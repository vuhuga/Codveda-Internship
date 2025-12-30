const { gql } = require('apollo-server-express');

const typeDefs = gql`
  scalar DateTime

  type User {
    id: ID!
    name: String!
    email: String!
    avatar: String
    bio: String
    role: Role!
    isActive: Boolean!
    posts: [Post!]!
    postCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Post {
    id: ID!
    title: String!
    content: String!
    author: User!
    featuredImage: String
    tags: [String!]!
    category: Category!
    status: PostStatus!
    views: Int!
    likes: [Like!]!
    likeCount: Int!
    comments: [Comment!]!
    commentCount: Int!
    publishedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Comment {
    id: ID!
    content: String!
    author: User!
    post: Post!
    parentComment: Comment
    replies: [Comment!]!
    replyCount: Int!
    likes: [Like!]!
    likeCount: Int!
    isEdited: Boolean!
    editedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Like {
    id: ID!
    user: User!
    createdAt: DateTime!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  enum Role {
    USER
    MODERATOR
    ADMIN
  }

  enum Category {
    TECHNOLOGY
    LIFESTYLE
    BUSINESS
    EDUCATION
    ENTERTAINMENT
    OTHER
  }

  enum PostStatus {
    DRAFT
    PUBLISHED
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input PostInput {
    title: String!
    content: String!
    featuredImage: String
    tags: [String!]
    category: Category!
    status: PostStatus
  }

  input UpdatePostInput {
    title: String
    content: String
    featuredImage: String
    tags: [String!]
    category: Category
    status: PostStatus
  }

  input CommentInput {
    content: String!
    postId: ID!
    parentCommentId: ID
  }

  input UpdateCommentInput {
    content: String!
  }

  input UserUpdateInput {
    name: String
    bio: String
    avatar: String
  }

  type Query {
    # User queries
    me: User
    users(limit: Int, offset: Int, search: String, role: Role): [User!]!
    user(id: ID!): User

    # Post queries
    posts(
      limit: Int
      offset: Int
      category: Category
      status: PostStatus
      search: String
      authorId: ID
    ): [Post!]!
    post(id: ID!): Post
    myPosts(limit: Int, offset: Int, status: PostStatus): [Post!]!

    # Comment queries
    comments(postId: ID!, limit: Int, offset: Int): [Comment!]!
    comment(id: ID!): Comment

    # Statistics
    stats: Stats!
  }

  type Mutation {
    # Authentication
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!

    # User mutations
    updateProfile(input: UserUpdateInput!): User!

    # Post mutations
    createPost(input: PostInput!): Post!
    updatePost(id: ID!, input: UpdatePostInput!): Post!
    deletePost(id: ID!): Boolean!
    likePost(id: ID!): Post!
    unlikePost(id: ID!): Post!

    # Comment mutations
    createComment(input: CommentInput!): Comment!
    updateComment(id: ID!, input: UpdateCommentInput!): Comment!
    deleteComment(id: ID!): Boolean!
    likeComment(id: ID!): Comment!
    unlikeComment(id: ID!): Comment!
  }

  type Subscription {
    # Post subscriptions
    postAdded: Post!
    postUpdated: Post!
    postDeleted: ID!
    postLiked: Post!

    # Comment subscriptions
    commentAdded(postId: ID!): Comment!
    commentUpdated: Comment!
    commentDeleted: ID!

    # User subscriptions
    userOnline: User!
    userOffline: ID!
  }

  type Stats {
    totalUsers: Int!
    totalPosts: Int!
    totalComments: Int!
    publishedPosts: Int!
    draftPosts: Int!
    usersOnline: Int!
    postsToday: Int!
    commentsToday: Int!
  }
`;

module.exports = typeDefs;