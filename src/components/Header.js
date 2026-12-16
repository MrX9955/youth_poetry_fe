import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';

export default function Header({ onMenuClick }) {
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

      {/* ── LEFT: hamburger + logo ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {user && (
          <button
            className="header-hamburger"
            onClick={onMenuClick}
            aria-label="Toggle menu"
          >
            <i className="fa-solid fa-bars" />
          </button>
        )}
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
        </Link>
      </div>

      {/* ── CENTER nav removed — buttons moved to right ── */}

      {/* ── RIGHT: actions ── */}
      <div className="yp-header-right">
        {user ? (
          <>
            {/* Nav icon buttons with hover tooltip */}
            {[
              { path: '/write-text',   icon: 'fa-solid fa-pen-nib',       label: 'Write',  color: '#7c3aed' },
              { path: '/upload-pdf',   icon: 'fa-regular fa-file-pdf',    label: 'PDF',    color: '#dc2626' },
              { path: '/upload-image', icon: 'fa-regular fa-image',       label: 'Image',  color: '#0369a1' },
              { path: '/upload-video', icon: 'fa-solid fa-film',          label: 'Short',  color: '#059669' },
              { path: '/my-files',     icon: 'fa-regular fa-folder-open', label: 'Files',  color: '#d97706' },
              { path: '/shorts',       icon: 'fa-solid fa-play',          label: 'Shorts', color: '#db2777' },
            ].map((item) => {
              const isActive = window.location.pathname === item.path;
              return (
                <div key={item.path} style={{ position: 'relative' }} className="header-nav-wrap">
                  <motion.button
                    onClick={() => navigate(item.path)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.93 }}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      border: isActive ? `1.5px solid ${item.color}55` : '1.5px solid transparent',
                      background: isActive ? `${item.color}15` : 'transparent',
                      color: isActive ? item.color : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      transition: 'all 0.18s',
                      padding: 0,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = item.color;
                      e.currentTarget.style.background = `${item.color}15`;
                      e.currentTarget.style.borderColor = `${item.color}44`;
                    }}
                    onMouseLeave={e => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--text-secondary)';
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.borderColor = 'transparent';
                      } else {
                        e.currentTarget.style.color = item.color;
                        e.currentTarget.style.background = `${item.color}15`;
                        e.currentTarget.style.borderColor = `${item.color}55`;
                      }
                    }}
                  >
                    <i className={item.icon}></i>
                  </motion.button>

                  {/* Hover tooltip */}
                  <div className="header-nav-tooltip">{item.label}</div>
                </div>
              );
            })}

            <div style={{ width: 1, height: 20, background: 'var(--gray-200)', margin: '0 4px' }} />

            {/* Avatar dropdown */}
            <div className="dropdown-wrapper" ref={dropdownRef}>
              <motion.button
                className="yp-avatar-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                title="Profile"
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
                    <button className="dropdown-item" onClick={() => { navigate('/my-files'); setDropdownOpen(false); }}>
                      <i className="fa-regular fa-folder-open"></i> My Files
                    </button>
                    <button className="dropdown-item" onClick={() => { navigate('/write-text'); setDropdownOpen(false); }}>
                      <i className="fa-solid fa-pen-nib"></i> Write Poetry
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
