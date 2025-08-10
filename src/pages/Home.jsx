import React from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Home = () => {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Welcome, {user?.username || 'User'}!</h1>
      <p>Your role: {user?.role}</p>
      <button
        onClick={() => {
          logout();
          toast.info('Logged out');
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default Home;
