import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Create post form state
  const [newPost, setNewPost] = useState({ title: '', body: '' });
  
  // Edit post state
  const [editingPost, setEditingPost] = useState(null);
  const [editPost, setEditPost] = useState({ title: '', body: '' });

  // Fetch posts on component mount
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://jsonplaceholder.typicode.com/posts');
      if (!response.ok) throw new Error('Failed to fetch posts');
      const data = await response.json();
      setPosts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Create a new post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.body.trim()) {
      alert('Please fill in both title and body');
      return;
    }

    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        body: JSON.stringify({
          title: newPost.title,
          body: newPost.body,
          userId: 1,
        }),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      });
      
      if (!response.ok) throw new Error('Failed to create post');
      const data = await response.json();
      
      // Add new post to the top of the list
      setPosts([data, ...posts]);
      setNewPost({ title: '', body: '' });
      alert('Post created successfully!');
    } catch (err) {
      alert('Error creating post: ' + err.message);
    }
  };

  // Start editing a post
  const handleEditClick = (post) => {
    setEditingPost(post.id);
    setEditPost({ title: post.title, body: post.body });
  };

  // Update a post
  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editPost.title.trim() || !editPost.body.trim()) {
      alert('Please fill in both title and body');
      return;
    }

    try {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${editingPost}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            id: editingPost,
            title: editPost.title,
            body: editPost.body,
            userId: 1,
          }),
          headers: {
            'Content-type': 'application/json; charset=UTF-8',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to update post');
      const data = await response.json();

      // Update post in the list
      setPosts(posts.map(post => 
        post.id === editingPost ? { ...post, title: data.title, body: data.body } : post
      ));
      
      setEditingPost(null);
      setEditPost({ title: '', body: '' });
      alert('Post updated successfully!');
    } catch (err) {
      alert('Error updating post: ' + err.message);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingPost(null);
    setEditPost({ title: '', body: '' });
  };

  // Delete a post
  const handleDeletePost = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${id}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) throw new Error('Failed to delete post');

      // Remove post from the list
      setPosts(posts.filter(post => post.id !== id));
      alert('Post deleted successfully!');
    } catch (err) {
      alert('Error deleting post: ' + err.message);
    }
  };

  return (
    <div className="App">
      <h1>React REST API Example</h1>
      <h3><u>Gelo loves React!</u></h3>

      {/* Loading state */}
      {loading && <p className="loading">Loading posts...</p>}

      {/* Error state */}
      {error && <p className="error">Error: {error}</p>}

      {/* Posts List */}
      {!loading && !error && (
        <div className="posts-container">
          <h2>Posts ({posts.length})</h2>
          <ul className="posts-list">
            {posts.map(post => (
              <li key={post.id} className="post-item">
                <span className="post-content">
                  <strong>{post.title}</strong> - {post.body}
                </span>
                <button 
                  className="btn-edit"
                  onClick={() => handleEditClick(post)}
                >
                  Edit
                </button>
                <button 
                  className="btn-delete"
                  onClick={() => handleDeletePost(post.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Create Post Form */}
      <div className="form-section">
        <h2>Create a New Post</h2>
        <form onSubmit={handleCreatePost} className="post-form">
          <div className="form-group">
            <label htmlFor="create-title">Title:</label>
            <input
              type="text"
              id="create-title"
              value={newPost.title}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              placeholder="Enter post title"
            />
          </div>
          <div className="form-group">
            <label htmlFor="create-body">Body:</label>
            <textarea
              id="create-body"
              value={newPost.body}
              onChange={(e) => setNewPost({ ...newPost, body: e.target.value })}
              placeholder="Enter post body"
              rows="4"
            />
          </div>
          <button type="submit" className="btn-submit">Create Post</button>
        </form>
      </div>

      {/* Edit Post Form */}
      {editingPost && (
        <div className="form-section edit-section">
          <h2>Edit Post (ID: {editingPost})</h2>
          <form onSubmit={handleUpdatePost} className="post-form">
            <div className="form-group">
              <label htmlFor="edit-title">Title:</label>
              <input
                type="text"
                id="edit-title"
                value={editPost.title}
                onChange={(e) => setEditPost({ ...editPost, title: e.target.value })}
                placeholder="Enter post title"
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-body">Body:</label>
              <textarea
                id="edit-body"
                value={editPost.body}
                onChange={(e) => setEditPost({ ...editPost, body: e.target.value })}
                placeholder="Enter post body"
                rows="4"
              />
            </div>
            <div className="form-buttons">
              <button type="submit" className="btn-submit">Update Post</button>
              <button 
                type="button" 
                className="btn-cancel"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
