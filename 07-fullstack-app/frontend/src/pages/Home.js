import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDistanceToNow } from 'date-fns';

const Home = () => {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery(
    ['posts', { page, category, search }],
    () => postsAPI.getPosts({ page, category, search, limit: 6 }),
    {
      keepPreviousData: true,
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'technology', label: 'Technology' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'business', label: 'Business' },
    { value: 'education', label: 'Education' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'other', label: 'Other' },
  ];

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="error">Error loading posts</div>;

  const { posts, totalPages, currentPage } = data.data;

  return (
    <div className="container mt-4">
      <div className="text-center mb-4">
        <h1>Welcome to MERN Blog</h1>
        <p className="text-muted">Discover amazing stories and insights</p>
      </div>

      {/* Search and Filter */}
      <div className="card mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Search Posts</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or content..."
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <div className="text-center">
          <p>No posts found. Be the first to write something!</p>
          <Link to="/create-post" className="btn mt-2">
            Create Post
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-2">
            {posts.map(post => (
              <article key={post._id} className="card">
                <div className="card-body">
                  <h2 style={{ marginBottom: '1rem' }}>
                    <Link 
                      to={`/posts/${post._id}`}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      {post.title}
                    </Link>
                  </h2>
                  
                  <div className="post-meta">
                    <span>By {post.author.name}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(post.publishedAt))} ago</span>
                    <span>•</span>
                    <span>{post.category}</span>
                  </div>
                  
                  <p className="text-muted mb-3">
                    {post.content.substring(0, 150)}...
                  </p>
                  
                  <div className="post-actions">
                    <span className="text-muted">❤️ {post.likeCount}</span>
                    <span className="text-muted">👁️ {post.views}</span>
                    <Link to={`/posts/${post._id}`} className="btn btn-outline">
                      Read More
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="text-center mt-4">
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={currentPage === 1}
                  className="btn btn-outline"
                >
                  Previous
                </button>
                
                <span style={{ padding: '0.75rem 1rem', background: 'white', borderRadius: '4px' }}>
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={currentPage === totalPages}
                  className="btn btn-outline"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;