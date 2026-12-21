import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Founder from './Founder';

const SOCIAL = [
  { icon: 'fa-brands fa-facebook-f', href: 'https://facebook.com', label: 'Facebook', color: '#1877f2' },
  { icon: 'fa-brands fa-whatsapp',   href: 'https://wa.me/',        label: 'WhatsApp', color: '#25d366' },
  { icon: 'fa-brands fa-instagram',  href: 'https://instagram.com', label: 'Instagram', color: '#e1306c' },
  { icon: 'fa-brands fa-x-twitter',  href: 'https://twitter.com',   label: 'X/Twitter', color: '#000' },
  { icon: 'fa-regular fa-envelope',  href: 'mailto:contact@youthpoetry.in', label: 'Email', color: '#5b21b6' },
];

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="yp-footer">
      <Founder />
      <div className="footer-left">
        <i className="fa-solid fa-feather-pointed" style={{ color: 'var(--gold)', fontSize: 13 }}></i>
        YP 2025 — Made With Love In
        <img
          src="https://flagcdn.com/w20/in.png"
          alt="India"
          title="India"
          style={{ width: 22, height: 15, objectFit: 'cover', borderRadius: 2, verticalAlign: 'middle' }}
        />
      </div>
      <div className="footer-right">
        <span
          className="footer-link"
          onClick={() => navigate('/privacy')}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && navigate('/privacy')}
          style={{ textDecoration: 'none' }}
        >
          Privacy
        </span>
        <div className="footer-divider" />
        <span
          className="footer-link"
          onClick={() => navigate('/terms')}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && navigate('/terms')}
          style={{ textDecoration: 'none' }}
        >
          Term &amp; Conditions
        </span>
        <div className="footer-divider" />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Contact Us On</span>
        <div className="footer-social">
          {SOCIAL.map((s) => (
            <motion.a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              title={s.label}
              whileHover={{ y: -3, scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <i className={s.icon}></i>
            </motion.a>
          ))}
        </div>
      </div>
    </footer>
  );
}
