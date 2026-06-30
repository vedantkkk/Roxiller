import React from 'react';

const Navbar = ({ user, onLogout }) => {
  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="badge badge-admin">System Admin</span>;
      case 'owner':
        return <span className="badge badge-owner">Store Owner</span>;
      case 'normal':
        return <span className="badge badge-normal">Normal User</span>;
      default:
        return null;
    }
  };

  return (
    <nav className="navbar" id="app-navbar">
      <div className="navbar-container">
        <div className="navbar-brand" id="brand-logo">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 6px var(--primary-glow))' }}
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>RateStore</span>
        </div>

        {user && (
          <div className="navbar-user" id="navbar-user-controls">
            <div className="user-info">
              <span className="user-name" id="nav-user-name">
                {user.name}
              </span>
              <span className="user-role-badge">
                {getRoleBadge(user.role)}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="btn btn-secondary"
              id="logout-button"
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
