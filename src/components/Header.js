import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';

const sections = [
  ['Create', [
    ['/write-text', 'fa-solid fa-pen-nib', 'Write a piece'],
    ['/upload-pdf', 'fa-regular fa-file-pdf', 'Upload PDF'],
    ['/upload-image', 'fa-regular fa-image', 'Upload image'],
    ['/upload-video', 'fa-solid fa-film', 'Upload video'],
  ]],
  ['Community', [
    ['/home', 'fa-solid fa-house', 'Dashboard'],
    ['/home#reading', 'fa-solid fa-book-open', 'Read writing'],
    ['/my-files', 'fa-regular fa-folder-open', 'My files'],
    ['/shorts', 'fa-solid fa-play', 'Shorts'],
    ['/home#messages', 'fa-regular fa-comment-dots', 'Messages'],
    ['/home#notifications', 'fa-regular fa-bell', 'Notifications'],
  ]],
  ['Events', [
    ['/events', 'fa-regular fa-calendar', 'All events'],
    ['/events?create=1', 'fa-solid fa-plus', 'Create event'],
  ]],
  ['Account', [
    ['/profile', 'fa-regular fa-user', 'Edit profile'],
    ['/profile#accounts', 'fa-solid fa-user-group', 'Switch account'],
  ]],
];

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const trigger = useRef(null);
  useEffect(() => {
    setDropdownOpen(false);
    if (!location.hash) {
      window.scrollTo(0, 0);
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    }
  }, [location]);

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

      <div className="yp-header-right">
        {user ? (
          <>
            <div className="dropdown-wrapper" ref={dropdownRef}
              onBlur={e => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDropdownOpen(false);
              }}
              onKeyDown={e => {
                if (e.key === 'Escape') {
                  setDropdownOpen(false);
                  trigger.current.focus();
                }
              }}>
              <motion.button
                ref={trigger} className="yp-avatar-btn" aria-controls={dropdownOpen ? "profile-links" : undefined}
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
                    id="profile-links" className="dropdown-menu"
                    initial={{ opacity: 0, y: -10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    <div className="dropdown-header">
                      <div className="dropdown-header-name">{user.penName || `${user.firstName} ${user.lastName}`}</div>
                      <div className="dropdown-header-email">{user.email}</div>
                    </div>
                    <nav aria-label="Profile shortcuts">
                      {sections.map(([title, links]) => (
                        <div className="profile-group" key={title}>
                          <h3>{title}</h3>
                          {links.map(([to, icon, label]) => (
                            <Link className="dropdown-item" key={to} to={to}
                              onClick={() => setDropdownOpen(false)}>
                              <i className={icon} aria-hidden="true" />{label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </nav>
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
