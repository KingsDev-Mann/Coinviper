import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AuthModal = ({ isOpen, onClose, mode = 'login' }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const { login, signup } = useAuth();
  const [verificationUrl, setVerificationUrl] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (mode === 'login') {
      const success = login(username, password);
      if (success === true || success?.ok) {
        toast.success('Welcome back!');
        onClose();
        if (success?.isAdmin || username === process.env.REACT_APP_DEMO_ADMIN_USERNAME) {
          navigate('/admin');
        } else {
          navigate('/profile');
        }
      } else if (success?.reason === 'email_unverified') {
        toast.error('Please confirm your email before signing in.');
      } else {
        toast.error('Invalid credentials');
      }
    } else {
      if (!username || !password || !email) {
        toast.error('Please fill all fields');
        return;
      }
      const success = signup(username, password, email);
      if (success?.ok && success.requiresVerification) {
        setVerificationUrl(success.verificationUrl);
        toast.success('Account created. Confirm your email to continue.');
      } else {
        toast.error('Username already exists');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>&times;</button>
        <h2>{mode === 'login' ? 'Login' : 'Sign Up'}</h2>
        {verificationUrl && (
          <div className="auth-verification-notice" role="status">
            <p>Demo verification link generated. In production this is sent by the backend email provider.</p>
            <button type="button" className="btn secondary" onClick={() => navigate(verificationUrl)}>
              Confirm demo email
            </button>
          </div>
        )}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
            />
          </div>
          
          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          <button type="submit" className="btn submit-btn">
            {mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>
        <div className="auth-footer">
          <div className="auth-footer-nav">
            <button className="btn home" onClick={() => window.location.href = '/'}>
              Back to Main Site
            </button>
            <button className="btn secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
