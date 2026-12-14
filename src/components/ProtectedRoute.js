import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0d0b1a, #1a0550)',
        flexDirection: 'column', gap: 20,
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16,
          background: 'linear-gradient(135deg, #5b21b6, #7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Cinzel, serif', fontWeight: 700,
          color: '#c9a84c', fontSize: 20,
          boxShadow: '0 8px 32px rgba(91,33,182,0.5)',
          animation: 'pulse 2s ease-in-out infinite',
        }}>
          YP
        </div>
        <div style={{ width: 200, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: '40%',
            background: 'linear-gradient(90deg, #5b21b6, #c9a84c)',
            borderRadius: 2,
            animation: 'loadSlide 1.2s ease-in-out infinite',
          }} />
        </div>
        <style>{`
          @keyframes loadSlide {
            0%   { transform: translateX(-100%); }
            50%  { transform: translateX(150%); }
            100% { transform: translateX(350%); }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50%       { transform: scale(1.07); }
          }
        `}</style>
      </div>
    );
  }

  return user ? children : <Navigate to="/" replace />;
}
