import React, { useState } from 'react';
import { passwordError, passwordHint } from '../utils/password';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { forgotPassword, resetPassword } from '../utils/api';
import Logo from '../assets/Logo.png';

function AuthShell({ children }) {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0d0b1a 0%, #1a0550 50%, #0d0b1a 100%)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 32px', display: 'flex', alignItems: 'center' }}>
        <button onClick={() => navigate('/')}
          style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
            <img src={Logo} alt="Youth Poetry Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span style={{ fontFamily: 'Cinzel, serif', fontSize: 17, fontWeight: 700, color: '#fff', letterSpacing: 1.5 }}>Youth Poetry</span>
        </button>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)', borderRadius: 22,
            padding: '40px 36px', width: '100%', maxWidth: 420, boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Please enter your email');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
      toast.success('Reset link sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell>
      {sent ? (
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 70, height: 70, borderRadius: '50%', background: 'rgba(201,168,76,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 30 }}>
            <i className="fa-regular fa-envelope-open" style={{ color: '#c9a84c' }}></i>
          </div>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 20, color: '#fff', marginBottom: 12 }}>Check Your Email</h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
            We sent a password reset link to <strong style={{ color: '#c9a84c' }}>{email}</strong>. It expires in 15 minutes.
          </p>
          <button onClick={() => navigate('/')}
            style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', border: 'none', borderRadius: 10, padding: '11px 24px', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer', width: '100%' }}>
            Back to Login
          </button>
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(91,33,182,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>
              <i className="fa-solid fa-key" style={{ color: '#a78bfa' }}></i>
            </div>
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 20, color: '#fff', marginBottom: 8 }}>Reset Password</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>Enter your email to receive a reset link</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <i className="fa-regular fa-envelope" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)', fontSize: 14 }}></i>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com"
                  style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 10, padding: '11px 16px 11px 42px', color: '#fff', fontSize: 14, outline: 'none' }}
                />
              </div>
            </div>
            <button type="submit" disabled={loading}
              style={{ width: '100%', background: 'linear-gradient(135deg, #c9a84c, #e8c96d)', border: 'none', borderRadius: 10, padding: '12px', color: '#1a0550', fontWeight: 700, fontSize: 14, cursor: 'pointer', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}>
              {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Sending...</> : <><i className="fa-solid fa-paper-plane"></i> Send Reset Link</>}
            </button>
            <button type="button" onClick={() => navigate('/')}
              style={{ width: '100%', background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <i className="fa-solid fa-arrow-left"></i> Back to Login
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const navigate    = useNavigate();
  const { token }   = useParams();
  const [form, setForm]     = useState({ password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    const error = passwordError(form.password);
    if (error) return toast.error(error);
    setLoading(true);
    try {
      await resetPassword(token, form.password);
      toast.success('Password reset successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed — link may have expired');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(91,33,182,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>
          <i className="fa-solid fa-lock-open" style={{ color: '#a78bfa' }}></i>
        </div>
        <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 20, color: '#fff', marginBottom: 8 }}>New Password</h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>Choose a strong new password</p>
      </div>
      <form onSubmit={handleSubmit}>
        {[['password','New Password'],['confirm','Confirm Password']].map(([n,l]) => (
          <div key={n} style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>{l}</label>
            <div style={{ position: 'relative' }}>
              <input type={showPw ? 'text' : 'password'} value={form[n]} onChange={e => setForm({ ...form, [n]: e.target.value })}
                style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 10, padding: '11px 44px 11px 14px', color: '#fff', fontSize: 14, outline: 'none' }}
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 14 }}>
                <i className={`fa-regular fa-eye${showPw ? '-slash' : ''}`}></i>
              </button>
            </div>
          </div>
        ))}
        <p style={{ fontSize: 13, lineHeight: 1.5, color: '#eee7ff', marginBottom: 16 }}>{passwordHint}</p>
        <button type="submit" disabled={loading}
          style={{ width: '100%', background: 'linear-gradient(135deg, #c9a84c, #e8c96d)', border: 'none', borderRadius: 10, padding: '12px', color: '#1a0550', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}>
          {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</> : <><i className="fa-solid fa-lock"></i> Set New Password</>}
        </button>
      </form>
    </AuthShell>
  );
}
