import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { loginUser, googleAuth } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ReportFeedbackModal from '../components/ReportFeedbackModal';
import Logo from '../assets/Logo.png';
import LoginBgImage from '../assets/my img.png';
import { randomPortrait } from './poetPortraits';

/* ─── Floating Particles ───────────────────────────────────────── */
function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    dur: Math.random() * 6 + 4,
    delay: Math.random() * 4,
    color: i % 3 === 0 ? '#c9a84c' : i % 3 === 1 ? '#7c3aed' : '#ffffff',
  }));
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {particles.map(p => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            background: p.color,
            opacity: 0.15,
          }}
          animate={{ y: [-20, 20, -20], opacity: [0.08, 0.2, 0.08] }}
          transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ─── Animated Lamp Component ──────────────────────────────────── */
function AnimatedLamp({ isLit, onChainClick }) {
  const [isPulling, setIsPulling] = useState(false);
  const startY = useRef(null);

  const handlePointerDown = (e) => {
    startY.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerUp = (e) => {
    if (startY.current === null) return;
    startY.current = null;
    setIsPulling(true);
    setTimeout(() => {
      onChainClick();
      setIsPulling(false);
    }, 220);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      setIsPulling(true);
      setTimeout(() => {
        onChainClick();
        setIsPulling(false);
      }, 220);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label="Pull lamp rope to toggle login"
      style={{
        position: 'relative',
        width: 310,
        height: 270,
        cursor: isPulling ? 'grabbing' : 'grab',
        touchAction: 'none',
        outline: 'none',
      }}
    >
      {/* Lamp wire */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: 0,
        width: 5,
        height: 62,
        transform: 'translateX(-50%)',
        borderRadius: 5,
        background: 'linear-gradient(90deg, #17110b, #82602e, #181009)',
      }} />

      {/* Lamp cap */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: 50,
        width: 76,
        height: 46,
        transform: 'translateX(-50%)',
        borderRadius: '15px 15px 8px 8px',
        background: 'linear-gradient(90deg, #17100a, #755126 40%, #24160b)',
        boxShadow: 'inset 0 2px rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.4)',
      }} />

      {/* Lamp shade */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: 82,
        width: 300,
        height: 125,
        transform: 'translateX(-50%)',
        borderRadius: '50% 50% 22% 22%',
        background: isLit 
          ? 'linear-gradient(180deg, #302013, #130b05 75%)'
          : 'linear-gradient(180deg, #20150d, #080604 75%)',
        clipPath: 'polygon(8% 0, 92% 0, 100% 88%, 78% 100%, 22% 100%, 0 88%)',
        boxShadow: isLit
          ? '0 0 90px rgba(255,173,59,0.22), 0 16px 35px rgba(0,0,0,0.55)'
          : '0 16px 35px rgba(0,0,0,0.55)',
        transition: 'background 0.7s, box-shadow 0.7s',
      }}>
        {/* Bulb */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: 20,
          width: 43,
          height: 52,
          transform: 'translateX(-50%)',
          borderRadius: '48% 48% 45% 45%',
          background: isLit ? '#fff5c7' : '#fff2cf',
          opacity: isLit ? 1 : 0.12,
          boxShadow: isLit
            ? '0 0 25px 9px rgba(255,203,100,0.72), 0 0 90px 35px rgba(255,163,45,0.28)'
            : '0 0 0 rgba(255,180,61,0)',
          transition: '0.6s ease',
        }} />
      </div>

      {/* Rope */}
      <motion.div
        animate={{
          y: isPulling ? 17 : 0,
        }}
        transition={{
          duration: 0.22,
          ease: [0.2, 0.8, 0.2, 1],
        }}
        style={{
          position: 'absolute',
          left: '50%',
          top: 207,
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Rope thread */}
        <div style={{
          width: 3,
          height: 55,
          borderRadius: 4,
          background: 'repeating-linear-gradient(0deg, #a97935 0 2px, #5c3a17 2px 4px)',
          boxShadow: '1px 0 rgba(255,215,145,0.2)',
        }} />

        {/* Rope handle */}
        <div style={{
          width: 15,
          height: 23,
          borderRadius: '50% 50% 45% 45%',
          background: 'linear-gradient(90deg, #321c09, #d49a46, #4b2b0e)',
          boxShadow: '0 5px 10px rgba(0,0,0,0.4), inset 1px 1px rgba(255,255,255,0.2)',
        }} />
      </motion.div>

      {/* Warm light glow when lit */}
      {isLit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          style={{
            position: 'absolute',
            width: 'min(68vw, 920px)',
            height: 'min(68vw, 920px)',
            left: '50%',
            top: '-8%',
            transform: 'translateX(-50%)',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,193,92,0.42) 0%, rgba(255,158,50,0.18) 30%, rgba(255,130,20,0.07) 52%, transparent 72%)',
            filter: 'blur(35px)',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        />
      )}
    </motion.div>
  );
}

/* ─── Main Landing Page ────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [lampLit, setLampLit] = useState(() => window.innerWidth <= 768);
  const [portrait, setPortrait] = useState(() => randomPortrait());
  const heroRef = useRef(null);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please enter email and password');
    setLoading(true);
    try {
      const { data } = await loginUser(form);
      login(data.user, data.token);
      toast.success(`Welcome back, ${data.user.penName || data.user.firstName}! 🪶`);
      navigate('/home');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    try {
      const { data } = await googleAuth(credentialResponse.credential);
      login(data.user, data.token);
      toast.success(`Welcome, ${data.user.firstName}! 🪶`);
      navigate('/home');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google login failed');
    } finally { setLoading(false); }
  };

  // Scroll to hero login
  const scrollToLogin = () => {
    heroRef.current?.scrollIntoView({ behavior: 'smooth' });
    // Auto-light the lamp when scrolling to login
    if (!lampLit) {
      setLampLit(true);
    }
  };

  // Handle lamp chain click
  const handleLampChainClick = () => {
    if (lampLit) setPortrait(randomPortrait(portrait));
    setLampLit(!lampLit);
  };

  const features = [
    { icon: 'fa-solid fa-pen-nib', color: '#7c3aed', bg: 'rgba(124,58,237,0.15)', title: 'Write Poetry', desc: 'Compose and publish your poems with a beautiful literary editor.' },
    { icon: 'fa-regular fa-file-pdf', color: '#dc2626', bg: 'rgba(220,38,38,0.15)', title: 'Upload PDFs', desc: 'Share your poetry collections as PDF documents with preview.' },
    { icon: 'fa-regular fa-image', color: '#0369a1', bg: 'rgba(3,105,161,0.15)', title: 'Share Images', desc: 'Post visual poetry — illustrations, calligraphy, and art.' },
    { icon: 'fa-solid fa-film', color: '#059669', bg: 'rgba(5,150,105,0.15)', title: 'Short Videos', desc: 'Perform and share spoken word poetry as short videos.' },
    { icon: 'fa-solid fa-robot', color: '#c9a84c', bg: 'rgba(201,168,76,0.15)', title: 'AI Assistant', desc: 'Get help from our poetry-trained chatbot anytime.' },
    { icon: 'fa-solid fa-shield-halved', color: '#5b21b6', bg: 'rgba(91,33,182,0.15)', title: 'Secure Platform', desc: 'KYC verification, JWT auth, and Google OAuth keep you safe.' },
  ];

  const steps = [
    { n: '01', title: 'Create Account', desc: 'Sign up with your email or Google. Add your pen name and verify your identity.', icon: 'fa-solid fa-user-plus' },
    { n: '02', title: 'Share Your Art', desc: 'Write text poetry, upload PDFs, images, or record short poetry videos.', icon: 'fa-solid fa-upload' },
    { n: '03', title: 'Connect & Inspire', desc: 'Discover fellow poets, like their work, and build your creative legacy.', icon: 'fa-solid fa-heart' },
  ];

  const poets = [
    { name: 'Mirza Ghalib', quote: '"Hazaron khwahishen aisi..."' },
    { name: 'Gulzar', quote: '"Koi toh baat hai..."' },
    { name: 'Kabir Das', quote: '"Dheere dheere re mana..."' },
    { name: 'Mahadevi Varma', quote: '"Main neer bhari dukh ki badali..."' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0d0b1a 0%, #1a0550 45%, #0d0b1a 100%)', position: 'relative', overflowX: 'hidden' }}>
      <Particles />

      {/* ── NAVBAR ── */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        style={{
          position: 'sticky', top: 0, zIndex: 100,
          background: 'rgba(13,11,26,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '0 32px', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            overflow: 'hidden',
            boxShadow: '0 4px 14px rgba(91,33,182,0.5)',
            flexShrink: 0,
          }}>
            <img src={Logo} alt="Youth Poetry Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span style={{ fontFamily: 'Cinzel, serif', fontSize: 18, fontWeight: 700, color: '#ffffff', letterSpacing: 2, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
            Youth Poetry
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => { setShowModal(true); }}
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 14px', color: '#ffffff', fontSize: 13, cursor: 'pointer', fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
          >
            Report
          </button>
          <button
            onClick={scrollToLogin}
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 16px', color: '#ffffff', fontSize: 13, cursor: 'pointer', fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
          >Login</button>
          <button
            onClick={() => navigate('/signup')}
            style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', border: 'none', borderRadius: 8, padding: '7px 18px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 3px 12px rgba(91,33,182,0.4)' }}
          >Sign Up</button>
        </div>
      </motion.nav>

      {/* ── HERO SECTION ── */}
      <section ref={heroRef} style={{ padding: '60px 32px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', minHeight: 'calc(100vh - 64px)', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: 1400, width: '100%', display: 'flex', alignItems: 'flex-start', gap: 60, flexWrap: 'wrap', justifyContent: 'space-between' }} className="landing-hero-inner">

          {/* Left: hero text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={{ flex: 1, minWidth: 320, maxWidth: 550 }}
            className="landing-hero-text"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, border: '1px solid rgba(201,168,76,0.35)', background: 'rgba(201,168,76,0.08)', color: '#ffffff', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 24, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
            >
              <i className="fa-solid fa-feather-pointed"></i> India's Youth Poetry Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 900, color: '#ffffff', lineHeight: 1.15, marginBottom: 20, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
            >
              Where Words<br />
              Become Poetry
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{ fontSize: 18, color: '#ffffff', lineHeight: 1.75, marginBottom: 36, fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
            >
              A sacred space for young poets to express, share, and inspire through text, images, PDFs, and short videos.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}
            >
              <button
                onClick={() => navigate('/signup')}
                style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c96d)', color: '#1a0550', padding: '13px 28px', borderRadius: 12, fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', boxShadow: '0 6px 24px rgba(201,168,76,0.4)', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <i className="fa-solid fa-feather-pointed"></i> Start Writing Free
              </button>
              <button
                onClick={scrollToLogin}
                style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', padding: '13px 28px', borderRadius: 12, fontWeight: 600, fontSize: 15, border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <i className="fa-solid fa-right-to-bracket"></i> Login
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              style={{ display: 'flex', gap: 28, marginTop: 44, paddingTop: 28, borderTop: '1px solid rgba(255,255,255,0.08)' }}
            >
              {[['∞', 'Poems'], ['4+', 'Content Types'], ['100%', 'Free']].map(([n, l]) => (
                <div key={l}>
                  <div style={{ fontFamily: 'Cinzel, serif', fontSize: 22, fontWeight: 700, color: '#ffffff', textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>{n}</div>
                  <div style={{ fontSize: 12, color: '#ffffff', marginTop: 3, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>{l}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Center: Animated Lamp */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: '0 0 auto',
            }}
          >
            <AnimatedLamp isLit={lampLit} onChainClick={handleLampChainClick} />
          </motion.div>

          {/* The mounted form sizes both states and preserves typed credentials. */}
          <div className="landing-hero-login"
            style={{ position: 'relative', flex: '0 0 auto', minWidth: 320, maxWidth: 380 }}>
          {!lampLit && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              style={{
                position: 'absolute', inset: 0, borderRadius: 24, overflow: 'hidden',
                background: '#170d30', border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
              }}
            >
              <div aria-hidden="true" style={{
                position: 'absolute', inset: -24, opacity: 0.55, filter: 'blur(22px)',
                background: `url("${portrait.src}") center / cover`,
              }} />
              <img src={portrait.src} alt={portrait.name} style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain',
              }} />
            </motion.div>
          )}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.94, rotateY: -360 }}
            animate={{ 
              opacity: lampLit ? 1 : 0,
              x: lampLit ? 0 : 40,
              scale: lampLit ? 1 : 0.94,
              rotateY: lampLit ? 0 : -360,
            }}
            transition={{ 
              opacity: { duration: 0.52 },
              x: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
              rotateY: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{ 
              visibility: lampLit ? 'visible' : 'hidden',
              pointerEvents: lampLit ? 'auto' : 'none',
              transformOrigin: 'center center',
              perspective: 1000,
            }}
            aria-hidden={!lampLit}
          >
            <div style={{
              background: `url(${LoginBgImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 24,
              padding: '36px 32px',
              boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Very light transparent overlay for text readability */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.1)',
                backdropFilter: 'blur(0px)',
                zIndex: 0,
              }}></div>
              
              {/* Content wrapper with higher z-index */}
              <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 18, fontWeight: 700, color: '#ffffff', textAlign: 'center', letterSpacing: 2, marginBottom: 8, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale', textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
                LOGIN HERE
              </h2>
              <p style={{ textAlign: 'center', color: '#ffffff', fontSize: 12, marginBottom: 28, letterSpacing: 0.5, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale', textShadow: '0 2px 6px rgba(0,0,0,0.5)' }}>
                Sign in to your poetry world
              </p>

              <form onSubmit={handleLogin}>
                {/* Email */}
                <div className="login-input-wrap">
                  <i className="fa-regular fa-envelope login-input-icon"></i>
                  <input
                    className="login-input"
                    name="email"
                    type="email"
                    placeholder="Email address"
                    value={form.email}
                    onChange={handle}
                    autoComplete="email"
                  />
                </div>

                {/* Password */}
                <div className="login-input-wrap" style={{ position: 'relative' }}>
                  <i className="fa-solid fa-lock login-input-icon"></i>
                  <input
                    className="login-input"
                    name="password"
                    type={showPw ? 'text' : 'password'}
                    placeholder="Password"
                    value={form.password}
                    onChange={handle}
                    autoComplete="current-password"
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: 14, padding: 0 }}
                  >
                    <i className={`fa-regular fa-eye${showPw ? '-slash' : ''}`}></i>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{ width: '100%', background: 'linear-gradient(135deg, #c9a84c, #e8c96d)', color: '#1a0550', border: 'none', borderRadius: 12, padding: '13px', fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 20px rgba(201,168,76,0.35)', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.25s' }}
                >
                  {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Signing in...</> : <><i className="fa-solid fa-right-to-bracket"></i> Sign In</>}
                </button>
              </form>

              <div className="login-divider">or continue with</div>

              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error('Google authentication failed')}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  text="signin_with"
                  cancel_on_tap_outside={false}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 20 }}>
                <button
                  onClick={() => navigate('/forgot-password')}
                  style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: 13, cursor: 'pointer', textDecoration: 'underline', padding: 0, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
                >
                  Forgot Password?
                </button>
                <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
                <button
                  onClick={() => navigate('/signup')}
                  style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}
                >
                  Create Account
                </button>
              </div>
              </div>
            </div>
          </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section style={{ padding: '80px 32px', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', marginBottom: 60 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 999, border: '1px solid rgba(201,168,76,0.3)', background: 'rgba(201,168,76,0.07)', color: '#ffffff', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
              Platform Features
            </div>
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(26px, 4vw, 40px)', fontWeight: 700, color: '#ffffff', marginBottom: 14, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
              Everything a Poet Needs
            </h2>
            <p style={{ fontSize: 16, color: '#ffffff', maxWidth: 520, margin: '0 auto', lineHeight: 1.7, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
              Powerful tools to express, share and preserve your poetic voice.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                className="feature-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
              >
                <div className="feature-icon" style={{ background: f.bg }}>
                  <i className={f.icon} style={{ color: f.color }}></i>
                </div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '80px 32px', background: 'rgba(255,255,255,0.02)', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: 56 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 999, border: '1px solid rgba(124,58,237,0.35)', background: 'rgba(124,58,237,0.08)', color: '#ffffff', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
              How It Works
            </div>
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(26px, 4vw, 40px)', fontWeight: 700, color: '#ffffff', marginBottom: 12, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
              Your Journey Starts Here
            </h2>
          </motion.div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                className="step-card"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: 'linear-gradient(135deg, #5b21b6, #7c3aed)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Cinzel, serif', fontSize: 16, fontWeight: 700, color: '#fff',
                  boxShadow: '0 4px 16px rgba(91,33,182,0.4)', flexShrink: 0,
                }}>
                  {s.n}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Cinzel, serif', fontSize: 17, fontWeight: 700, color: '#ffffff', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
                    <i className={s.icon} style={{ color: '#ffffff', fontSize: 14 }}></i>
                    {s.title}
                  </div>
                  <div style={{ fontSize: 14, color: '#ffffff', lineHeight: 1.6, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>{s.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── QUOTES SHOWCASE ── */}
      <section style={{ padding: '80px 32px', position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ marginBottom: 48 }}
          >
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(24px, 3.5vw, 36px)', fontWeight: 700, color: '#ffffff', marginBottom: 8, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
              Voices That Inspired Us
            </h2>
            <p style={{ color: '#ffffff', fontSize: 15, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>Legends who showed the world the power of words.</p>
          </motion.div>

          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
            {poets.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -6, scale: 1.03 }}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 16,
                  padding: '20px 24px',
                  minWidth: 180,
                  cursor: 'default',
                }}
              >
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, fontStyle: 'italic', color: '#ffffff', marginBottom: 12, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>{p.quote}</div>
                <div style={{ fontFamily: 'Cinzel, serif', fontSize: 12, fontWeight: 700, color: '#ffffff', letterSpacing: 1, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>— {p.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ padding: '80px 32px', position: 'relative', zIndex: 1 }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            maxWidth: 700, margin: '0 auto', textAlign: 'center',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 28,
            padding: '56px 40px',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 20 }}>🪶</div>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(24px, 4vw, 38px)', fontWeight: 700, color: '#ffffff', marginBottom: 16, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
            Ready to Share Your Voice?
          </h2>
          <p style={{ fontSize: 16, color: '#ffffff', marginBottom: 36, lineHeight: 1.7, fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
            Join hundreds of young poets expressing their soul through words, art, and performance.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/signup')}
              style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c96d)', color: '#1a0550', padding: '14px 36px', borderRadius: 12, fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', boxShadow: '0 6px 24px rgba(201,168,76,0.4)', display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <i className="fa-solid fa-feather-pointed"></i> Join Youth Poetry
            </button>
            <button
              onClick={scrollToLogin}
              style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', padding: '14px 32px', borderRadius: 12, fontWeight: 600, fontSize: 15, border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer' }}
            >
              Sign In
            </button>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '20px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
        background: 'rgba(0,0,0,0.2)', position: 'relative', zIndex: 1,
      }}>
        <span style={{ fontSize: 13, color: '#ffffff', fontStyle: 'normal', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>
          <img src={Logo} alt="YP" style={{ width: 22, height: 22, objectFit: 'contain', borderRadius: 5 }} />
          YP 2025 — Made With Love
          <img
            src="https://flagcdn.com/w20/in.png"
            alt="India"
            title="India"
            style={{ width: 22, height: 15, objectFit: 'cover', borderRadius: 2, display: 'inline-block', verticalAlign: 'middle' }}
          />
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/privacy')} style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: 13, cursor: 'pointer', textDecoration: 'none', fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>Privacy</button>
          <button onClick={() => navigate('/terms')} style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: 13, cursor: 'pointer', textDecoration: 'none', fontWeight: 600, textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' }}>Terms & Conditions</button>
          <div style={{ display: 'flex', gap: 10 }}>
            {[['fa-brands fa-facebook-f', 'https://facebook.com'], ['fa-brands fa-whatsapp', 'https://wa.me/'], ['fa-brands fa-instagram', 'https://instagram.com'], ['fa-brands fa-x-twitter', 'https://twitter.com'], ['fa-regular fa-envelope', 'mailto:contact@youthpoetry.in']].map(([icon, href]) => (
              <a key={icon} href={href} target="_blank" rel="noreferrer"
                style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)', fontSize: 13, transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(91,33,182,0.3)'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
              >
                <i className={icon}></i>
              </a>
            ))}
          </div>
        </div>
      </footer>

      {showModal && <ReportFeedbackModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
