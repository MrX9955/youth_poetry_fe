import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID || ''}>
      <AuthProvider>
        <App />
        <Toaster
          position="top-center"
          containerStyle={{
            left: 'var(--toast-left, 12px)',
            right: 'var(--toast-right, 12px)',
            top: 'var(--toast-top, 76px)',
          }}
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1a1a2e',
              color: '#fff',
              borderRadius: '10px',
              border: '1px solid #5b21b6',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              maxWidth: 'min(350px, 100%)',
              overflowWrap: 'anywhere',
            },
            success: { iconTheme: { primary: '#c9a84c', secondary: '#1a1a2e' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
