import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import SortableTable from '../components/SortableTable';

const OwnerDashboard = () => {
  const { showSuccess, showError } = useToast();
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' or 'security'

  // Analytics data state
  const [store, setStore] = useState(null);
  const [stats, setStats] = useState({ averageRating: 0, totalRatings: 0 });
  const [ratings, setRatings] = useState([]);
  const [sort, setSort] = useState({ sortBy: 'created_at', sortOrder: 'DESC' });
  const [loading, setLoading] = useState(false);

  // Security password state
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Fetch Owner Store stats & ratings
  const fetchOwnerStats = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('sortBy', sort.sortBy);
      params.append('sortOrder', sort.sortOrder);

      const data = await api.get(`/owner/store-stats?${params.toString()}`);
      setStore(data.store);
      setStats(data.stats);
      setRatings(data.ratings);
    } catch (err) {
      showError(err.message || 'Failed to fetch store statistics.');
    } finally {
      setLoading(false);
    }
  }, [sort, showError]);

  useEffect(() => {
    if (activeTab === 'analytics') {
      fetchOwnerStats();
    }
  }, [activeTab, fetchOwnerStats]);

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

  // Render static stars
  const renderStars = (rating) => {
    const score = parseInt(rating, 10);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= score ? 'var(--warning)' : 'var(--text-muted)', fontSize: '1.1rem' }}>
          ★
        </span>
      );
    }
    return <div className="star-rating-display">{stars}</div>;
  };

  // Password Form validation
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

  // Columns definition
  const columns = [
    { key: 'name', label: 'User Name', sortable: true, render: (row) => row.user_name },
    { key: 'email', label: 'Email Address', sortable: true, render: (row) => row.user_email },
    { key: 'address', label: 'Address', sortable: false, render: (row) => <span title={row.user_address}>{row.user_address.length > 40 ? `${row.user_address.substring(0, 40)}...` : row.user_address}</span> },
    { key: 'rating', label: 'Rating Given', sortable: true, render: (row) => renderStars(row.rating) },
    {
      key: 'created_at',
      label: 'Date Rated',
      sortable: true,
      render: (row) => new Date(row.rated_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  ];

  return (
    <div className="main-content" id="owner-dashboard-root">
      {activeTab === 'analytics' && store && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }} id="owner-hero-panels">
          {/* Store Info Card */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span className="user-role" style={{ color: 'var(--success)' }}>Active Store Registry</span>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.2rem', marginBottom: '0.75rem' }}>{store.name}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', color: 'var(--text-secondary)' }}>
              <div><strong>Email:</strong> {store.email}</div>
              <div><strong>Address:</strong> {store.address}</div>
            </div>
          </div>

          {/* Average Rating Score Card */}
          <div className="glass-panel" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span className="stat-label">Store Score</span>
            <h1 style={{ fontSize: '4.5rem', fontWeight: '900', color: 'var(--warning)', fontFamily: 'var(--font-display)', lineHeight: '1', margin: '0.5rem 0' }} id="owner-store-avg-rating">
              {parseFloat(stats.averageRating).toFixed(1)}
            </h1>
            <div>
              {renderStars(Math.round(parseFloat(stats.averageRating)))}
            </div>
            <span className="stat-label" style={{ marginTop: '0.5rem', fontSize: '0.75rem' }} id="owner-store-ratings-count">
              {stats.totalRatings} user rating{stats.totalRatings !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}

      <div className="glass-panel">
        <div className="tabs-container">
          <button
            className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
            id="tab-store-analytics"
          >
            Store Reviews
          </button>
          <button
            className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
            id="tab-owner-security"
          >
            Account Security
          </button>
        </div>

        {activeTab === 'analytics' ? (
          <div>
            <h3 style={{ marginBottom: '1.25rem' }}>User Rating Feed</h3>
            {loading && ratings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Loading reviews feed...
              </div>
            ) : (
              <SortableTable
                columns={columns}
                data={ratings}
                sortBy={sort.sortBy}
                sortOrder={sort.sortOrder}
                onSort={handleSort}
                emptyMessage="No users have rated your store yet."
              />
            )}
          </div>
        ) : (
          <div style={{ maxWidth: '450px', margin: '0 auto', padding: '1rem 0' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Update Password</h3>
            <form onSubmit={handlePasswordSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="owner-old-password">Current Password</label>
                <input
                  type="password"
                  id="owner-old-password"
                  className={`form-input ${passwordErrors.oldPassword ? 'is-invalid' : ''}`}
                  value={passwordForm.oldPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, oldPassword: e.target.value }))}
                  disabled={passwordLoading}
                />
                {passwordErrors.oldPassword && <span className="form-error">{passwordErrors.oldPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="owner-new-password">New Password</label>
                <input
                  type="password"
                  id="owner-new-password"
                  className={`form-input ${passwordErrors.newPassword ? 'is-invalid' : ''}`}
                  placeholder="8-16 chars, 1 uppercase, 1 special symbol"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  disabled={passwordLoading}
                />
                {passwordErrors.newPassword && <span className="form-error">{passwordErrors.newPassword}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="owner-confirm-password">Confirm New Password</label>
                <input
                  type="password"
                  id="owner-confirm-password"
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

export default OwnerDashboard;
