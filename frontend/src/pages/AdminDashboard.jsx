import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import SortableTable from '../components/SortableTable';

const AdminDashboard = () => {
  const { showSuccess, showError } = useToast();
  
  // Dashboard Stats
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'stores'

  // Users Listing State
  const [users, setUsers] = useState([]);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [userSort, setUserSort] = useState({ sortBy: 'created_at', sortOrder: 'DESC' });

  // Stores Listing State
  const [stores, setStores] = useState([]);
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'created_at', sortOrder: 'DESC' });

  // Modals state
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null); // For detail view

  // Form states - Add User
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', address: '', role: 'normal' });
  const [userFormErrors, setUserFormErrors] = useState({});
  const [userFormLoading, setUserFormLoading] = useState(false);

  // Form states - Add Store
  const [storeForm, setStoreForm] = useState({
    storeName: '',
    storeEmail: '',
    storeAddress: '',
    ownerName: '',
    ownerPassword: ''
  });
  const [storeFormErrors, setStoreFormErrors] = useState({});
  const [storeFormLoading, setStoreFormLoading] = useState(false);

  // Fetch Stats
  const fetchStats = async () => {
    try {
      const data = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (userFilters.name) params.append('name', userFilters.name);
      if (userFilters.email) params.append('email', userFilters.email);
      if (userFilters.address) params.append('address', userFilters.address);
      if (userFilters.role) params.append('role', userFilters.role);
      
      params.append('sortBy', userSort.sortBy);
      params.append('sortOrder', userSort.sortOrder);

      const data = await api.get(`/admin/users?${params.toString()}`);
      setUsers(data);
    } catch (err) {
      showError('Failed to fetch users list.');
    }
  }, [userFilters, userSort, showError]);

  // Fetch Stores
  const fetchStores = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (storeFilters.name) params.append('name', storeFilters.name);
      if (storeFilters.email) params.append('email', storeFilters.email);
      if (storeFilters.address) params.append('address', storeFilters.address);

      params.append('sortBy', storeSort.sortBy);
      params.append('sortOrder', storeSort.sortOrder);

      const data = await api.get(`/admin/stores?${params.toString()}`);
      setStores(data);
    } catch (err) {
      showError('Failed to fetch stores list.');
    }
  }, [storeFilters, storeSort, showError]);

  // Trigger loads
  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else {
      fetchStores();
    }
  }, [activeTab, fetchUsers, fetchStores]);

  // Handle Sort changes
  const handleUserSort = (columnKey) => {
    setUserSort((prev) => {
      const isSame = prev.sortBy === columnKey;
      return {
        sortBy: columnKey,
        sortOrder: isSame ? (prev.sortOrder === 'ASC' ? 'DESC' : 'ASC') : 'ASC'
      };
    });
  };

  const handleStoreSort = (columnKey) => {
    setStoreSort((prev) => {
      const isSame = prev.sortBy === columnKey;
      return {
        sortBy: columnKey,
        sortOrder: isSame ? (prev.sortOrder === 'ASC' ? 'DESC' : 'ASC') : 'ASC'
      };
    });
  };

  // Form validations helpers
  const validateUserForm = () => {
    const errs = {};
    if (!userForm.name) {
      errs.name = 'Name is required.';
    } else if (userForm.name.trim().length < 20 || userForm.name.trim().length > 60) {
      errs.name = `Name must be between 20 and 60 characters. Current: ${userForm.name.trim().length}`;
    }

    if (!userForm.email) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userForm.email)) {
      errs.email = 'Please provide a valid email.';
    }

    if (!userForm.address) {
      errs.address = 'Address is required.';
    } else if (userForm.address.trim().length > 400) {
      errs.address = 'Address cannot exceed 400 characters.';
    }

    if (!userForm.password) {
      errs.password = 'Password is required.';
    } else {
      if (userForm.password.length < 8 || userForm.password.length > 16) {
        errs.password = 'Password must be between 8 and 16 characters.';
      } else {
        const hasUpper = /[A-Z]/.test(userForm.password);
        const hasSpecial = /[^A-Za-z0-9]/.test(userForm.password);
        if (!hasUpper || !hasSpecial) {
          errs.password = 'Password must contain at least 1 uppercase letter and 1 special symbol.';
        }
      }
    }

    setUserFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStoreForm = () => {
    const errs = {};
    if (!storeForm.storeName) {
      errs.storeName = 'Store Name is required.';
    } else if (storeForm.storeName.trim().length < 20 || storeForm.storeName.trim().length > 60) {
      errs.storeName = `Store Name must be 20-60 characters. Current: ${storeForm.storeName.trim().length}`;
    }

    if (!storeForm.storeEmail) {
      errs.storeEmail = 'Store Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeForm.storeEmail)) {
      errs.storeEmail = 'Please provide a valid email.';
    }

    if (!storeForm.storeAddress) {
      errs.storeAddress = 'Store Address is required.';
    } else if (storeForm.storeAddress.trim().length > 400) {
      errs.storeAddress = 'Store Address must not exceed 400 characters.';
    }

    if (!storeForm.ownerName) {
      errs.ownerName = 'Owner Name is required.';
    } else if (storeForm.ownerName.trim().length < 20 || storeForm.ownerName.trim().length > 60) {
      errs.ownerName = `Owner Name must be 20-60 characters. Current: ${storeForm.ownerName.trim().length}`;
    }

    if (!storeForm.ownerPassword) {
      errs.ownerPassword = 'Owner Password is required.';
    } else {
      if (storeForm.ownerPassword.length < 8 || storeForm.ownerPassword.length > 16) {
        errs.ownerPassword = 'Password must be between 8 and 16 characters.';
      } else {
        const hasUpper = /[A-Z]/.test(storeForm.ownerPassword);
        const hasSpecial = /[^A-Za-z0-9]/.test(storeForm.ownerPassword);
        if (!hasUpper || !hasSpecial) {
          errs.ownerPassword = 'Password must contain at least 1 uppercase letter and 1 special symbol.';
        }
      }
    }

    setStoreFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit User
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    if (!validateUserForm()) return;

    setUserFormLoading(true);
    try {
      await api.post('/admin/users', userForm);
      showSuccess(`User "${userForm.name}" created successfully.`);
      setIsAddUserOpen(false);
      setUserForm({ name: '', email: '', password: '', address: '', role: 'normal' });
      fetchUsers();
      fetchStats();
    } catch (err) {
      if (err.errors) {
        setUserFormErrors(err.errors);
      } else {
        showError(err.message || 'Failed to create user.');
      }
    } finally {
      setUserFormLoading(false);
    }
  };

  // Submit Store
  const handleAddStoreSubmit = async (e) => {
    e.preventDefault();
    if (!validateStoreForm()) return;

    setStoreFormLoading(true);
    try {
      await api.post('/admin/stores', storeForm);
      showSuccess(`Store "${storeForm.storeName}" and its Owner created successfully.`);
      setIsAddStoreOpen(false);
      setStoreForm({
        storeName: '',
        storeEmail: '',
        storeAddress: '',
        ownerName: '',
        ownerPassword: ''
      });
      fetchStores();
      fetchStats();
    } catch (err) {
      if (err.errors) {
        setStoreFormErrors(err.errors);
      } else {
        showError(err.message || 'Failed to create store.');
      }
    } finally {
      setStoreFormLoading(false);
    }
  };

  // Stars renderer
  const renderStars = (rating) => {
    const score = parseFloat(rating);
    if (isNaN(score) || score === 0) return <span style={{ color: 'var(--text-muted)' }}>No ratings</span>;

    const stars = [];
    const rounded = Math.round(score);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= rounded ? 'var(--warning)' : 'var(--text-muted)' }}>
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

  // Columns definition
  const userColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (row) => <span title={row.address}>{row.address.length > 40 ? `${row.address.substring(0, 40)}...` : row.address}</span> },
    { key: 'role', label: 'Role', sortable: true, render: (row) => (
      <span className={`badge badge-${row.role}`}>
        {row.role === 'normal' ? 'User' : row.role === 'owner' ? 'Owner' : 'Admin'}
      </span>
    )},
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      width: '100px',
      render: (row) => (
        <button
          className="btn btn-secondary"
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
          onClick={() => setSelectedUser(row)}
        >
          View Details
        </button>
      )
    }
  ];

  const storeColumns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Store Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (row) => <span title={row.address}>{row.address.length > 50 ? `${row.address.substring(0, 50)}...` : row.address}</span> },
    { key: 'average_rating', label: 'Overall Rating', sortable: true, render: (row) => renderStars(row.average_rating) }
  ];

  return (
    <div className="main-content" id="admin-dashboard-root">
      {/* Quick Stats Panel */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div className="stat-details">
            <span className="stat-value" id="stats-users-count">{stats.totalUsers}</span>
            <span className="stat-label">Total Users</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon secondary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <div className="stat-details">
            <span className="stat-value" id="stats-stores-count">{stats.totalStores}</span>
            <span className="stat-label">Total Stores</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <div className="stat-details">
            <span className="stat-value" id="stats-ratings-count">{stats.totalRatings}</span>
            <span className="stat-label">Total Ratings</span>
          </div>
        </div>
      </div>

      {/* Action panel */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" id="btn-add-user" onClick={() => setIsAddUserOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
          Add New User
        </button>
        <button className="btn btn-primary" id="btn-add-store" onClick={() => setIsAddStoreOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
          Add New Store
        </button>
      </div>

      {/* Main Listing Section */}
      <div className="glass-panel">
        <div className="tabs-container">
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
            id="tab-users-list"
          >
            Users Registry
          </button>
          <button
            className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
            onClick={() => setActiveTab('stores')}
            id="tab-stores-list"
          >
            Registered Stores
          </button>
        </div>

        {activeTab === 'users' ? (
          <div>
            {/* User Filters */}
            <div className="filter-row">
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Filter by Name..."
                value={userFilters.name}
                onChange={(e) => setUserFilters((prev) => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Filter by Email..."
                value={userFilters.email}
                onChange={(e) => setUserFilters((prev) => ({ ...prev, email: e.target.value }))}
              />
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Filter by Address..."
                value={userFilters.address}
                onChange={(e) => setUserFilters((prev) => ({ ...prev, address: e.target.value }))}
              />
              <select
                className="form-input filter-input"
                value={userFilters.role}
                onChange={(e) => setUserFilters((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option value="">All Roles</option>
                <option value="normal">Normal User</option>
                <option value="admin">System Admin</option>
                <option value="owner">Store Owner</option>
              </select>
            </div>

            {/* Users Table */}
            <SortableTable
              columns={userColumns}
              data={users}
              sortBy={userSort.sortBy}
              sortOrder={userSort.sortOrder}
              onSort={handleUserSort}
              emptyMessage="No users match the filter criteria."
            />
          </div>
        ) : (
          <div>
            {/* Store Filters */}
            <div className="filter-row">
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Filter by Store Name..."
                value={storeFilters.name}
                onChange={(e) => setStoreFilters((prev) => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Filter by Store Email..."
                value={storeFilters.email}
                onChange={(e) => setStoreFilters((prev) => ({ ...prev, email: e.target.value }))}
              />
              <input
                type="text"
                className="form-input filter-input"
                placeholder="Filter by Address..."
                value={storeFilters.address}
                onChange={(e) => setStoreFilters((prev) => ({ ...prev, address: e.target.value }))}
              />
            </div>

            {/* Stores Table */}
            <SortableTable
              columns={storeColumns}
              data={stores}
              sortBy={storeSort.sortBy}
              sortOrder={storeSort.sortOrder}
              onSort={handleStoreSort}
              emptyMessage="No stores match the filter criteria."
            />
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create User Account</h3>
              <button
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                onClick={() => setIsAddUserOpen(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddUserSubmit} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-input"
                    value={userForm.role}
                    onChange={(e) => setUserForm((prev) => ({ ...prev, role: e.target.value }))}
                  >
                    <option value="normal">Normal User</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className={`form-input ${userFormErrors.name ? 'is-invalid' : ''}`}
                    placeholder="Min 20 characters, Max 60 characters"
                    value={userForm.name}
                    onChange={(e) => setUserForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                  {userFormErrors.name && <span className="form-error">{userFormErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className={`form-input ${userFormErrors.email ? 'is-invalid' : ''}`}
                    placeholder="e.g. user@domain.com"
                    value={userForm.email}
                    onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))}
                  />
                  {userFormErrors.email && <span className="form-error">{userFormErrors.email}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea
                    className={`form-input ${userFormErrors.address ? 'is-invalid' : ''}`}
                    placeholder="Enter street address (Max 400 characters)"
                    rows="3"
                    value={userForm.address}
                    onChange={(e) => setUserForm((prev) => ({ ...prev, address: e.target.value }))}
                  />
                  {userFormErrors.address && <span className="form-error">{userFormErrors.address}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className={`form-input ${userFormErrors.password ? 'is-invalid' : ''}`}
                    placeholder="8-16 chars, 1 uppercase, 1 special symbol"
                    value={userForm.password}
                    onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))}
                  />
                  {userFormErrors.password && <span className="form-error">{userFormErrors.password}</span>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddUserOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={userFormLoading}>
                  {userFormLoading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {isAddStoreOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3>Register New Store</h3>
              <button
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                onClick={() => setIsAddStoreOpen(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddStoreSubmit} noValidate>
              <div className="modal-body">
                <h4 style={{ marginBottom: '1rem', color: 'var(--secondary)' }}>Store Details</h4>
                <div className="form-group">
                  <label className="form-label">Store Name</label>
                  <input
                    type="text"
                    className={`form-input ${storeFormErrors.storeName ? 'is-invalid' : ''}`}
                    placeholder="Min 20 characters, Max 60 characters"
                    value={storeForm.storeName}
                    onChange={(e) => setStoreForm((prev) => ({ ...prev, storeName: e.target.value }))}
                  />
                  {storeFormErrors.storeName && <span className="form-error">{storeFormErrors.storeName}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Store Email</label>
                  <input
                    type="email"
                    className={`form-input ${storeFormErrors.storeEmail ? 'is-invalid' : ''}`}
                    placeholder="e.g. contact@store.com"
                    value={storeForm.storeEmail}
                    onChange={(e) => setStoreForm((prev) => ({ ...prev, storeEmail: e.target.value }))}
                  />
                  {storeFormErrors.storeEmail && <span className="form-error">{storeFormErrors.storeEmail}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">Store Address</label>
                  <textarea
                    className={`form-input ${storeFormErrors.storeAddress ? 'is-invalid' : ''}`}
                    placeholder="Enter store location (Max 400 characters)"
                    rows="2"
                    value={storeForm.storeAddress}
                    onChange={(e) => setStoreForm((prev) => ({ ...prev, storeAddress: e.target.value }))}
                  />
                  {storeFormErrors.storeAddress && <span className="form-error">{storeFormErrors.storeAddress}</span>}
                </div>

                <h4 style={{ marginBottom: '1rem', color: 'var(--secondary)', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                  Store Owner Account
                </h4>
                <div className="form-group">
                  <label className="form-label">Owner Name</label>
                  <input
                    type="text"
                    className={`form-input ${storeFormErrors.ownerName ? 'is-invalid' : ''}`}
                    placeholder="Min 20 characters, Max 60 characters"
                    value={storeForm.ownerName}
                    onChange={(e) => setStoreForm((prev) => ({ ...prev, ownerName: e.target.value }))}
                  />
                  {storeFormErrors.ownerName && <span className="form-error">{storeFormErrors.ownerName}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Owner Password</label>
                  <input
                    type="password"
                    className={`form-input ${storeFormErrors.ownerPassword ? 'is-invalid' : ''}`}
                    placeholder="8-16 chars, 1 uppercase, 1 special symbol"
                    value={storeForm.ownerPassword}
                    onChange={(e) => setStoreForm((prev) => ({ ...prev, ownerPassword: e.target.value }))}
                  />
                  {storeFormErrors.ownerPassword && <span className="form-error">{storeFormErrors.ownerPassword}</span>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddStoreOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={storeFormLoading}>
                  {storeFormLoading ? 'Registering...' : 'Register Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>User Registry details</h3>
              <button
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                onClick={() => setSelectedUser(null)}
              >
                ×
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span className="form-label">Full Name</span>
                <div style={{ fontSize: '1.1rem', fontWeight: '600', marginTop: '0.2rem' }}>{selectedUser.name}</div>
              </div>
              <div>
                <span className="form-label">Email Address</span>
                <div style={{ marginTop: '0.2rem' }}>{selectedUser.email}</div>
              </div>
              <div>
                <span className="form-label">Role</span>
                <div style={{ marginTop: '0.2rem' }}>
                  <span className={`badge badge-${selectedUser.role}`}>
                    {selectedUser.role === 'normal' ? 'Normal User' : selectedUser.role === 'owner' ? 'Store Owner' : 'System Admin'}
                  </span>
                </div>
              </div>
              <div>
                <span className="form-label">Address</span>
                <div style={{ marginTop: '0.2rem', color: 'var(--text-secondary)' }}>{selectedUser.address}</div>
              </div>
              {selectedUser.role === 'owner' && (
                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <span className="form-label">Associated Store</span>
                  <div style={{ fontWeight: '500', marginTop: '0.2rem' }}>{selectedUser.store_name || 'N/A'}</div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <span className="form-label" style={{ display: 'block', marginBottom: '0.2rem' }}>Store Average Rating</span>
                    {renderStars(selectedUser.average_rating)}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedUser(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
