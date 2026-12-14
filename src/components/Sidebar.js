import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const QUICK_ACTIONS = [
  { label: 'Write Poem',   path: '/write-text',   icon: 'fa-solid fa-pen-nib',       color: '#a78bfa' },
  { label: 'Upload PDF',   path: '/upload-pdf',   icon: 'fa-regular fa-file-pdf',    color: '#f87171' },
  { label: 'Share Image',  path: '/upload-image', icon: 'fa-regular fa-image',       color: '#60a5fa' },
  { label: 'Post Short',   path: '/upload-video', icon: 'fa-solid fa-film',          color: '#34d399' },
  { label: 'My Files',     path: '/my-files',     icon: 'fa-regular fa-folder-open', color: '#fbbf24' },
  { label: 'Watch Shorts', path: '/shorts',       icon: 'fa-solid fa-play',          color: '#f472b6' },
];

const NAV_SECTIONS = [
  {
    label: 'Create',
    items: [
      { label: 'Write Text', path: '/write-text', icon: 'fa-solid fa-pen-nib', color: '#a78bfa' },
      { label: 'PDF Upload', path: '/upload-pdf', icon: 'fa-regular fa-file-pdf', color: '#f87171' },
      { label: 'IMG Upload', path: '/upload-image', icon: 'fa-regular fa-image', color: '#60a5fa' },
      { label: 'Short Video', path: '/upload-video', icon: 'fa-solid fa-film', color: '#34d399' },
    ],
  },
  {
    label: 'Library',
    items: [
      { label: 'My Files', path: '/my-files', icon: 'fa-regular fa-folder-open', color: '#fbbf24' },
      { label: 'Shorts', path: '/shorts', icon: 'fa-solid fa-play', color: '#f472b6' },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [tooltip, setTooltip] = useState(null);

  const handleNav = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  const getInitial = () => (user?.penName || user?.firstName || 'U')[0].toUpperCase();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 49, display: 'none',
          }}
          id="sidebar-overlay"
        />
      )}

      <aside className={`yp-sidebar${isOpen ? ' open' : ''}`}>

        {/* ── Quick Actions Icon Strip ── */}
        <div style={{
          padding: '12px 10px 4px',
          marginBottom: 4,
        }}>
          <div style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.3)',
            marginBottom: 10,
            paddingLeft: 4,
          }}>
            Quick
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 6,
          }}>
            {QUICK_ACTIONS.map((action) => {
              const isActive = location.pathname === action.path;
              return (
                <div key={action.path} style={{ position: 'relative' }}>
                  <motion.button
                    onClick={() => handleNav(action.path)}
                    onMouseEnter={() => setTooltip(action.label)}
                    onMouseLeave={() => setTooltip(null)}
                    whileHover={{ scale: 1.12, y: -2 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      borderRadius: 10,
                      border: isActive
                        ? `1.5px solid ${action.color}66`
                        : '1.5px solid rgba(255,255,255,0.07)',
                      background: isActive
                        ? `${action.color}22`
                        : 'rgba(255,255,255,0.05)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 15,
                      color: isActive ? action.color : 'rgba(255,255,255,0.55)',
                      transition: 'all 0.2s',
                      padding: 0,
                    }}
                  >
                    <i className={action.icon}></i>
                  </motion.button>

                  {/* Tooltip */}
                  {tooltip === action.label && (
                    <motion.div
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        left: 'calc(100% + 10px)',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: '#1e1b4b',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 7,
                        padding: '5px 10px',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#fff',
                        whiteSpace: 'nowrap',
                        zIndex: 999,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                        pointerEvents: 'none',
                      }}
                    >
                      {/* Arrow */}
                      <div style={{
                        position: 'absolute',
                        left: -5,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 0,
                        height: 0,
                        borderTop: '5px solid transparent',
                        borderBottom: '5px solid transparent',
                        borderRight: '5px solid #1e1b4b',
                      }} />
                      {action.label}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="sidebar-divider" />

        {/* Nav sections */}
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <motion.button
                  key={item.path}
                  className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                  onClick={() => handleNav(item.path)}
                  title={item.label}
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <span
                    className="nav-icon"
                    style={isActive ? {
                      background: `linear-gradient(135deg, ${item.color}33, ${item.color}22)`,
                      color: item.color,
                    } : {}}
                  >
                    <i className={item.icon} style={isActive ? { color: item.color } : {}}></i>
                  </span>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      style={{
                        position: 'absolute', right: 12,
                        width: 6, height: 6,
                        borderRadius: '50%',
                        background: '#c9a84c',
                      }}
                    />
                  )}
                </motion.button>
              );
            })}
            <div className="sidebar-divider" />
          </div>
        ))}

        {/* Bottom user card */}
        {user && (
          <div className="sidebar-bottom">
            <div className="sidebar-user-card" onClick={() => handleNav('/profile')}>
              <div className="sidebar-user-avatar">
                {user.avatar
                  ? <img src={user.avatar} alt="av" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  : getInitial()}
              </div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">{user.penName || user.firstName}</div>
                <div className="sidebar-user-role">
                  <i className="fa-solid fa-feather-pointed" style={{ marginRight: 4, color: '#c9a84c', fontSize: 9 }}></i>
                  Poet
                </div>
              </div>
              <i className="fa-solid fa-chevron-right" style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11 }}></i>
            </div>
          </div>
        )}
      </aside>

      <style>{`
        @media (max-width: 768px) {
          #sidebar-overlay { display: block !important; }
        }
      `}</style>
    </>
  );
}
