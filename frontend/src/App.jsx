import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import { ToastProvider } from './context/ToastContext';
import { api } from './utils/api';

function MainAppContent() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [route, setRoute] = useState('login'); // 'login', 'register', 'dashboard'
  const [authChecking, setAuthChecking] = useState(true);

  // Authenticate on mount or token change
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setUser(null);
        setRoute('login');
        setAuthChecking(false);
        return;
      }

      try {
        const profile = await api.get('/auth/me');
        setUser(profile);
        setRoute('dashboard');
      } catch (err) {
        console.error('Session verification failed:', err);
        // Clear expired auth session
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setRoute('login');
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();
  }, [token]);

  const handleLoginSuccess = (newToken, loggedInUser) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(loggedInUser);
    setRoute('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setRoute('login');
  };

  if (authChecking) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <svg width="40" height="40" viewBox="0 0 50 50" style={{ animation: 'spin 1s linear infinite' }}>
          <circle cx="25" cy="25" r="20" fill="none" stroke="var(--primary)" strokeWidth="4" strokeDasharray="31.4 31.4" />
        </svg>
        <span style={{ color: 'var(--text-secondary)' }}>Verifying session...</span>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Route selector
  const renderPage = () => {
    if (!user) {
      if (route === 'register') {
        return <Register onNavigateToLogin={() => setRoute('login')} />;
      }
      return <Login onLoginSuccess={handleLoginSuccess} onNavigateToRegister={() => setRoute('register')} />;
    }

    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'normal':
        return <UserDashboard />;
      case 'owner':
        return <OwnerDashboard />;
      default:
        return <Login onLoginSuccess={handleLoginSuccess} onNavigateToRegister={() => setRoute('register')} />;
    }
  };

  return (
    <div className="app-container">
      <Navbar user={user} onLogout={handleLogout} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <MainAppContent />
    </ToastProvider>
  );
}

export default App;
