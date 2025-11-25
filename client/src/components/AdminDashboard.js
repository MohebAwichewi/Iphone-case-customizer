import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

function AdminDashboard() {
  const [customizations, setCustomizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedCustomization, setSelectedCustomization] = useState(null);

  useEffect(() => {
    fetchCustomizations();
  }, []);

  const fetchCustomizations = async () => {
    try {
      const response = await axios.get('/api/customizations');
      setCustomizations(response.data.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      ));
    } catch (error) {
      console.error('Error fetching customizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.patch(`/api/customizations/${id}/status`, { status: newStatus });
      fetchCustomizations();
      if (selectedCustomization?.id === id) {
        setSelectedCustomization({ ...selectedCustomization, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const deleteCustomization = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customization request?')) {
      return;
    }

    try {
      await axios.delete(`/api/customizations/${id}`);
      fetchCustomizations();
      if (selectedCustomization?.id === id) {
        setSelectedCustomization(null);
      }
    } catch (error) {
      console.error('Error deleting customization:', error);
      alert('Failed to delete customization');
    }
  };

  const filteredCustomizations = filter === 'all' 
    ? customizations 
    : customizations.filter(c => c.status === filter);

  const statusCounts = {
    all: customizations.length,
    pending: customizations.filter(c => c.status === 'pending').length,
    processing: customizations.filter(c => c.status === 'processing').length,
    completed: customizations.filter(c => c.status === 'completed').length,
    cancelled: customizations.filter(c => c.status === 'cancelled').length,
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <a href="/" className="home-link">← Back to Home</a>
      </header>

      <div className="admin-content">
        <div className="admin-sidebar">
          <div className="stats-section">
            <h2>Statistics</h2>
            <div className="stat-card">
              <div className="stat-label">Total Requests</div>
              <div className="stat-value">{statusCounts.all}</div>
            </div>
            <div className="stat-card pending">
              <div className="stat-label">Pending</div>
              <div className="stat-value">{statusCounts.pending}</div>
            </div>
            <div className="stat-card processing">
              <div className="stat-label">Processing</div>
              <div className="stat-value">{statusCounts.processing}</div>
            </div>
            <div className="stat-card completed">
              <div className="stat-label">Completed</div>
              <div className="stat-value">{statusCounts.completed}</div>
            </div>
            <div className="stat-card cancelled">
              <div className="stat-label">Cancelled</div>
              <div className="stat-value">{statusCounts.cancelled}</div>
            </div>
          </div>

          <div className="filter-section">
            <h2>Filter</h2>
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button
              className={`filter-btn ${filter === 'processing' ? 'active' : ''}`}
              onClick={() => setFilter('processing')}
            >
              Processing
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
            <button
              className={`filter-btn ${filter === 'cancelled' ? 'active' : ''}`}
              onClick={() => setFilter('cancelled')}
            >
              Cancelled
            </button>
          </div>
        </div>

        <div className="admin-main">
          {filteredCustomizations.length === 0 ? (
            <div className="empty-state">
              <p>No customization requests found.</p>
            </div>
          ) : (
            <div className="requests-list">
              {filteredCustomizations.map((customization) => (
                <div
                  key={customization.id}
                  className={`request-card ${customization.status}`}
                  onClick={() => setSelectedCustomization(customization)}
                >
                  <div className="request-header">
                    <div>
                      <h3>{customization.customerName}</h3>
                      <p className="request-model">{customization.iphoneModel}</p>
                    </div>
                    <span className={`status-badge ${customization.status}`}>
                      {customization.status}
                    </span>
                  </div>
                  <div className="request-info">
                    <p><strong>Email:</strong> {customization.email || 'N/A'}</p>
                    <p><strong>Phone:</strong> {customization.phone || 'N/A'}</p>
                    <p><strong>Date:</strong> {new Date(customization.createdAt).toLocaleDateString()}</p>
                  </div>
                  {customization.images && customization.images.length > 0 && (
                    <div className="request-images-preview">
                      {customization.images.slice(0, 3).map((img, idx) => (
                        <img
                          key={idx}
                          src={img.startsWith('http') ? img : `http://localhost:5000${img}`}
                          alt={`Preview ${idx + 1}`}
                          className="preview-thumb"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedCustomization && (
        <div className="modal-overlay" onClick={() => setSelectedCustomization(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Customization Details</h2>
              <button
                className="close-btn"
                onClick={() => setSelectedCustomization(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {selectedCustomization.customerName}</p>
                <p><strong>Email:</strong> {selectedCustomization.email || 'N/A'}</p>
                <p><strong>Phone:</strong> {selectedCustomization.phone || 'N/A'}</p>
                <p><strong>iPhone Model:</strong> {selectedCustomization.iphoneModel}</p>
                <p><strong>Date:</strong> {new Date(selectedCustomization.createdAt).toLocaleString()}</p>
              </div>

              {selectedCustomization.textContent && (
                <div className="detail-section">
                  <h3>Text Content</h3>
                  <p style={{ 
                    color: selectedCustomization.textColor, 
                    fontFamily: selectedCustomization.textFont,
                    fontSize: '1.2rem',
                    fontWeight: 'bold'
                  }}>
                    {selectedCustomization.textContent}
                  </p>
                </div>
              )}

              {selectedCustomization.images && selectedCustomization.images.length > 0 && (
                <div className="detail-section">
                  <h3>Uploaded Images</h3>
                  <div className="modal-images">
                    {selectedCustomization.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.startsWith('http') ? img : `http://localhost:5000${img}`}
                        alt={`Upload ${idx + 1}`}
                        className="modal-image"
                      />
                    ))}
                  </div>
                </div>
              )}

              {selectedCustomization.designNotes && (
                <div className="detail-section">
                  <h3>Design Notes</h3>
                  <p>{selectedCustomization.designNotes}</p>
                </div>
              )}

              <div className="detail-section">
                <h3>Status Management</h3>
                <div className="status-buttons">
                  <button
                    className={`status-btn ${selectedCustomization.status === 'pending' ? 'active' : ''}`}
                    onClick={() => updateStatus(selectedCustomization.id, 'pending')}
                  >
                    Pending
                  </button>
                  <button
                    className={`status-btn ${selectedCustomization.status === 'processing' ? 'active' : ''}`}
                    onClick={() => updateStatus(selectedCustomization.id, 'processing')}
                  >
                    Processing
                  </button>
                  <button
                    className={`status-btn ${selectedCustomization.status === 'completed' ? 'active' : ''}`}
                    onClick={() => updateStatus(selectedCustomization.id, 'completed')}
                  >
                    Completed
                  </button>
                  <button
                    className={`status-btn ${selectedCustomization.status === 'cancelled' ? 'active' : ''}`}
                    onClick={() => updateStatus(selectedCustomization.id, 'cancelled')}
                  >
                    Cancelled
                  </button>
                </div>
                <button
                  className="delete-btn"
                  onClick={() => deleteCustomization(selectedCustomization.id)}
                >
                  Delete Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;

