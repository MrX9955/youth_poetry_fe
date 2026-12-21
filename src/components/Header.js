import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };
  const getInitial = () => (user?.penName || user?.firstName || 'U')[0].toUpperCase();

  return (
    <header className={`yp-header${scrolled ? ' scrolled' : ''}`}>

        <Link to={user ? '/home' : '/'} style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <motion.img
            src={Logo}
            alt="Youth Poetry Logo"
            whileHover={{ scale: 1.05, filter: 'brightness(1.15)' }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            style={{
              height: 44,
              width: 'auto',
              maxWidth: 180,
              objectFit: 'contain',
              display: 'block',
              cursor: 'pointer',
            }}
          />
          <span className="wordmark">Youth Poetry</span>
        </Link>
      {user && (
        <nav className="yp-actions" aria-label="Poetry tools">
          {[
              { path: '/write-text',   icon: 'fa-solid fa-pen-nib',       label: 'Write' },
              { path: '/upload-pdf',   icon: 'fa-regular fa-file-pdf',    label: 'PDF' },
              { path: '/upload-image', icon: 'fa-regular fa-image',       label: 'Image' },
              { path: '/upload-video', icon: 'fa-solid fa-film',          label: 'Video' },
              { path: '/events', icon: 'fa-regular fa-calendar', label: 'Events' },
              { path: '/my-files',     icon: 'fa-regular fa-folder-open', label: 'Files' },
              { path: '/shorts',       icon: 'fa-solid fa-play',          label: 'Shorts' },
          ].map(item => (
            <NavLink key={item.path} to={item.path}>
              <i aria-hidden="true" className={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
      <div className="yp-header-right">
        {user ? (
          <>
            <div className="dropdown-wrapper" ref={dropdownRef}>
              <motion.button
                className="yp-avatar-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-label="Profile menu" aria-expanded={dropdownOpen} title="Profile"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
              >
                {user.avatar ? <img src={user.avatar} alt="avatar" /> : getInitial()}
              </motion.button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="dropdown-menu"
                    initial={{ opacity: 0, y: -10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    <div className="dropdown-header">
                      <div className="dropdown-header-name">{user.penName || `${user.firstName} ${user.lastName}`}</div>
                      <div className="dropdown-header-email">{user.email}</div>
                    </div>
                    <button className="dropdown-item" onClick={() => { navigate('/profile'); setDropdownOpen(false); }}>
                      <i className="fa-regular fa-user"></i> Manage Profile
                    </button>
                    <hr className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={handleLogout}>
                      <i className="fa-solid fa-right-from-bracket"></i> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>Login</button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/signup')}>Sign Up</button>
          </div>
        )}
      </div>

    </header>
  );
}
