import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { useNavigate, Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Feather, FileText, Image, Video, CalendarDays, FolderOpen, Clapperboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';

const tools = [
  ['/write-text', Feather, 'Write'],
  ['/upload-pdf', FileText, 'PDF'],
  ['/upload-image', Image, 'Image'],
  ['/upload-video', Video, 'Video'],
  ['/events', CalendarDays, 'Events'],
  ['/my-files', FolderOpen, 'Files'],
  ['/shorts', Clapperboard, 'Shorts'],
];

const profileLinks = [
  ['/profile', 'fa-regular fa-user', 'My Profile'],
  ['/notifications', 'fa-regular fa-bell', 'Notifications'],
  ['/switch-account', 'fa-solid fa-user-group', 'Switch Account'],
  ['/events?create=1', 'fa-solid fa-calendar-plus', 'Create Event'],
];

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const trigger = useRef(null);
  const header = useRef(null);
  useLayoutEffect(() => {
    const bar = header.current;
    const brand = bar.firstElementChild;
    const controls = bar.querySelector('.yp-actions') || bar.querySelector('.yp-header-right');
    const root = document.documentElement;
    // Center notifications in the gap, or below the entire bar on narrow screens.
    function positionToasts() {
      const left = brand.getBoundingClientRect().right + 16;
      const right = controls.getBoundingClientRect().left - 16;
      const fits = right - left >= 260;
      root.style.setProperty('--toast-left', (fits ? left : 12) + 'px');
      root.style.setProperty('--toast-right', (fits ? root.clientWidth - right : 12) + 'px');
      root.style.setProperty('--toast-top', (fits ? (bar.offsetHeight - 44) / 2 : bar.offsetHeight + 10) + 'px');
    }
    const observer = new ResizeObserver(positionToasts);
    [bar, brand, controls].forEach(element => observer.observe(element));
    positionToasts();
    return () => {
      observer.disconnect();
      ['--toast-left', '--toast-right', '--toast-top'].forEach(key => root.style.removeProperty(key));
    };
  }, [user]);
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

  const getInitial = () => (user?.penName || user?.firstName || 'U')[0].toUpperCase();

  return (
    <header ref={header} className={`yp-header${scrolled ? ' scrolled' : ''}`}>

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
          {tools.map(([path, Icon, label]) => (
            <NavLink key={path} to={path}>
              <Icon aria-hidden="true" size={19} strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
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
                    <nav aria-label="Profile shortcuts">
                      {profileLinks.map(([to, icon, label]) => (
                        <Link className="dropdown-item" key={to} to={to}
                          onClick={() => setDropdownOpen(false)}>
                          <i className={icon} aria-hidden="true" />{label}
                        </Link>
                      ))}
                    </nav>
                    <hr className="dropdown-divider" />
                    <button type="button" className="dropdown-item danger" onClick={() => {
                      setDropdownOpen(false);
                      logout();
                      navigate('/', { replace: true });
                    }}>
                      <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />Sign Out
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
