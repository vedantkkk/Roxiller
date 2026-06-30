import React, { useState } from 'react';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';

const Register = ({ onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { showSuccess, showError } = useToast();

  const validate = () => {
    const tempErrors = {};

    if (!name) {
      tempErrors.name = 'Name is required.';
    } else if (name.trim().length < 20 || name.trim().length > 60) {
      tempErrors.name = `Name must be between 20 and 60 characters. Current length: ${name.trim().length}`;
    }

    if (!email) {
      tempErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      tempErrors.email = 'Please enter a valid email address.';
    }

    if (!address) {
      tempErrors.address = 'Address is required.';
    } else if (address.trim().length > 400) {
      tempErrors.address = `Address cannot exceed 400 characters. Current length: ${address.trim().length}`;
    }

    if (!password) {
      tempErrors.password = 'Password is required.';
    } else {
      if (password.length < 8 || password.length > 16) {
        tempErrors.password = 'Password must be between 8 and 16 characters.';
      } else {
        const hasUppercase = /[A-Z]/.test(password);
        const hasSpecial = /[^A-Za-z0-9]/.test(password);
        if (!hasUppercase || !hasSpecial) {
          tempErrors.password = 'Password must contain at least 1 uppercase letter and 1 special character.';
        }
      }
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, address, password });
      showSuccess('Registration successful! You can now log in.');
      onNavigateToLogin();
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      } else {
        showError(err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-panel auth-card" id="register-container" style={{ maxWidth: '500px' }}>
        <div className="auth-header">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Join us as a Normal User to submit and view store reviews</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              Full Name
            </label>
            <input
              type="text"
              id="register-name"
              className={`form-input ${errors.name ? 'is-invalid' : ''}`}
              placeholder="Min 20 characters, Max 60 characters"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email Address
            </label>
            <input
              type="email"
              id="register-email"
              className={`form-input ${errors.email ? 'is-invalid' : ''}`}
              placeholder="e.g. yourname@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-address">
              Address
            </label>
            <textarea
              id="register-address"
              className={`form-input ${errors.address ? 'is-invalid' : ''}`}
              placeholder="Enter your street address (Max 400 characters)"
              rows="3"
              style={{ resize: 'vertical' }}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={loading}
            />
            {errors.address && <span className="form-error">{errors.address}</span>}
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <input
              type="password"
              id="register-password"
              className={`form-input ${errors.password ? 'is-invalid' : ''}`}
              placeholder="8-16 chars, 1 uppercase, 1 special symbol"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: '1.25rem' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <button
            onClick={onNavigateToLogin}
            className="auth-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 'inherit' }}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
