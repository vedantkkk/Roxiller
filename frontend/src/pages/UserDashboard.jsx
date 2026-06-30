import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import SortableTable from '../components/SortableTable';

const UserDashboard = () => {
  const { showSuccess, showError } = useToast();
  const [activeTab, setActiveTab] = useState('directory'); // 'directory' or 'security'

  // Directory state
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });
  const [loading, setLoading] = useState(false);

  // Security state
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Fetch Stores list
  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.name) params.append('name', filters.name);
      if (filters.address) params.append('address', filters.address);
      params.append('sortBy', sort.sortBy);
      params.append('sortOrder', sort.sortOrder);

      const data = await api.get(`/user/stores?${params.toString()}`);
      setStores(data);
    } catch (err) {
      showError('Failed to load stores registry.');
    } finally {
      setLoading(false);
    }
  }, [filters, sort, showError]);

  useEffect(() => {
    if (activeTab === 'directory') {
      fetchStores();
    }
  }, [activeTab, fetchStores]);

  // Handle Sort Change
  const handleSort = (columnKey) => {
    setSort((prev) => {
      const isSame = prev.sortBy === columnKey;
      return {
        sortBy: columnKey,
        sortOrder: isSame ? (prev.sortOrder === 'ASC' ? 'DESC' : 'ASC') : 'ASC'
      };
    });
  };

  // Submit / Modify Rating handler
  const handleRatingClick = async (storeId, currentRating, clickedRating) => {
    try {
      if (currentRating === null) {
        // Submit new rating
        await api.post('/user/ratings', { storeId, rating: clickedRating });
        showSuccess('Rating submitted successfully!');
      } else {
        // Modify existing rating
        if (currentRating === clickedRating) return; // No change
        await api.put('/user/ratings', { storeId, rating: clickedRating });
        showSuccess('Rating updated successfully!');
      }
      fetchStores();
    } catch (err) {
      showError(err.message || 'Failed to submit rating.');
    }
  };

  // Render Interactive Star Selector
  const renderStarInput = (storeId, currentRating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isActive = currentRating !== null && i <= currentRating;
      stars.push(
        <button
          key={i}
          className={`rating-star-btn ${isActive ? 'active' : ''}`}
          onClick={() => handleRatingClick(storeId, currentRating, i)}
          title={`Rate ${i} star${i > 1 ? 's' : ''}`}
          type="button"
        >
          ★
        </button>
      );
    }
    return (
      <div className="star-rating-input">
        {stars}
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
          {currentRating !== null ? `(Your Rating: ${currentRating})` : '(Not Rated)'}
        </span>
      </div>
    );
  };

  // Render Average Stars
  const renderAverageStars = (rating) => {
    const score = parseFloat(rating);
    if (isNaN(score) || score === 0) return <span style={{ color: 'var(--text-muted)' }}>No ratings</span>;

    const stars = [];
    const rounded = Math.round(score);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= rounded ? 'var(--warning)' : 'var(--text-muted)', fontSize: '1.2rem' }}>
          ★
        </span>
      );
    }
    return (
      <div className="star-rating-display">
        {stars}
        <span className="rating-score">({score.toFixed(1)})</span>
      </div>
    );
  };

  // Password update form handler
  const validatePasswordForm = () => {
    const errs = {};
    if (!passwordForm.oldPassword) {
      errs.oldPassword = 'Current password is required.';
    }

    if (!passwordForm.newPassword) {
      errs.newPassword = 'New password is required.';
    } else {
      if (passwordForm.newPassword.length < 8 || passwordForm.newPassword.length > 16) {
        errs.newPassword = 'Password must be between 8 and 16 characters.';
      } else {
        const hasUpper = /[A-Z]/.test(passwordForm.newPassword);
        const hasSpecial = /[^A-Za-z0-9]/.test(passwordForm.newPassword);
        if (!hasUpper || !hasSpecial) {
          errs.newPassword = 'Password must contain at least 1 uppercase letter and 1 special symbol.';
        }
      }
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setPasswordLoading(true);
    try {
      await api.put('/auth/update-password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      showSuccess('Password updated successfully.');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showError(err.message || 'Failed to update password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (row) => <span title={row.address}>{row.address}</span> },
    { key: 'average_rating', label: 'Overall Rating', sortable: true, render: (row) => renderAverageStars(row.average_rating) },
    { key: 'user_rating', label: 'Your Submitted Rating', sortable: true, render: (row) => renderStarInput(row.id, row.user_rating) }
  ];

  return (
    <div className="main-content" id="user-dashboard-root">
      <div className="glass-panel">
        <div className="tabs-container">
          <button
            className={`tab-btn ${activeTab === 'directory' ? 'active' : ''}`}
            onClick={() => setActiveTab('directory')}
            id="tab-store-directory"
          >
            Store Directory
          </button>
          <button
            className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
            id="tab-account-security"
          >
            Account Security
          </button>
        </div>

        {activeTab === 'directory' ? (
          <div>
            {/* Search Controls */}
            <div className="filter-row" style={{ marginBottom: '1.5rem' }}>
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Search stores by Name..."
                value={filters.name}
                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                id="search-store-name"
              />
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Search stores by Address..."
                value={filters.address}
                onChange={(e) => setFilters((prev) => ({ ...prev, address: e.target.value }))}
                id="search-store-address"
              />
            </div>

            {/* List */}
            {loading && stores.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Loading stores directory...
              </div>
            ) : (
              <SortableTable
                columns={columns}
                data={stores}
                sortBy={sort.sortBy}
                sortOrder={sort.sortOrder}
                onSort={handleSort}
                emptyMessage="No stores found matching your search."
              />
            )}
          </div>
        ) : (
          <div style={{ maxWidth: '450px', margin: '0 auto', padding: '1rem 0' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Update Password</h3>
            <form onSubmit={handlePasswordSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="old-password">Current Password</label>
                <input
                  type="password"
                  id="old-password"
                  className={`form-input ${passwordErrors.oldPassword ? 'is-invalid' : ''}`}
                  value={passwordForm.oldPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, oldPassword: e.target.value }))}
                  disabled={passwordLoading}
                />
                {passwordErrors.oldPassword && <span className="form-error">{passwordErrors.oldPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="new-password">New Password</label>
                <input
                  type="password"
                  id="new-password"
                  className={`form-input ${passwordErrors.newPassword ? 'is-invalid' : ''}`}
                  placeholder="8-16 chars, 1 uppercase, 1 special symbol"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  disabled={passwordLoading}
                />
                {passwordErrors.newPassword && <span className="form-error">{passwordErrors.newPassword}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="confirm-password">Confirm New Password</label>
                <input
                  type="password"
                  id="confirm-password"
                  className={`form-input ${passwordErrors.confirmPassword ? 'is-invalid' : ''}`}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  disabled={passwordLoading}
                />
                {passwordErrors.confirmPassword && <span className="form-error">{passwordErrors.confirmPassword}</span>}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={passwordLoading}>
                {passwordLoading ? 'Updating password...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
