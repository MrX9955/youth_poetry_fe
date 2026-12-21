import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/ForgotPasswordPage';
import Events from './pages/Events';
import Notifications from './pages/Notifications';
import HomePage from './pages/HomePage';
import WriteTextPage from './pages/WriteTextPage';
import UploadPDFPage from './pages/UploadPDFPage';
import UploadImagePage from './pages/UploadImagePage';
import UploadVideoPage from './pages/UploadVideoPage';
import MyFilesPage from './pages/MyFilesPage';
import ShortsPage from './pages/ShortsPage';
import ProfilePage from './pages/ProfilePage';
import PageLayout from './components/PageLayout';
import Accounts, { afterLogin } from './components/Accounts';
import UserProfilePage from './pages/UserProfilePage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import ProtectedRoute from './components/ProtectedRoute';

// Redirect if already logged in
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;
  return user ? <Navigate to={afterLogin()} replace /> : children;
}

export default function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Public / Guest routes */}
        <Route path="/" element={<GuestRoute><LandingPage /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/register" element={<Events registrationOnly />} />
        <Route path="/shorts" element={<ShortsPage />} />

        {/* Protected routes */}
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/write-text" element={<ProtectedRoute><WriteTextPage /></ProtectedRoute>} />
        <Route path="/upload-pdf" element={<ProtectedRoute><UploadPDFPage /></ProtectedRoute>} />
        <Route path="/upload-image" element={<ProtectedRoute><UploadImagePage /></ProtectedRoute>} />
        <Route path="/upload-video" element={<ProtectedRoute><UploadVideoPage /></ProtectedRoute>} />
        <Route path="/my-files" element={<ProtectedRoute><MyFilesPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/switch-account" element={<ProtectedRoute><PageLayout><Accounts /></PageLayout></ProtectedRoute>} />
        <Route path="/user/:id" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <i className="fa-solid fa-feather-pointed" style={{ fontSize: 56, color: '#5b21b6', display: 'block', marginBottom: 20 }}></i>
            <h2 style={{ fontFamily: 'Cinzel,serif', fontSize: 28, color: '#2d0a6b', marginBottom: 12 }}>Page Not Found</h2>
            <p style={{ color: '#6b7280', marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
            <a href="/" className="btn btn-primary">Go Home</a>
          </div>
        } />
      </Routes>
    </Router>
  );
}
