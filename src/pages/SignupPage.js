import React, { useState, useRef } from 'react';
import MobileField, { useMobile } from '../components/MobileField';
import { passwordError, passwordHint } from '../utils/password';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { registerUser, googleSignup, sendOtp, verifyOtp } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { afterLogin } from '../components/Accounts';
import Logo from '../assets/Logo.png';

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep]       = useState(0); // 0=email verify, 1=personal, 2=password
  const [otpEmail, setOtpEmail]     = useState('');
  const [otpValue, setOtpValue]     = useState('');
  const [otpSent,  setOtpSent]      = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const otpInputs = useRef([]);
  const [form, setForm] = useState({
    firstName:'', middleName:'', lastName:'',
    gender:'', email:'', penName:'',
    password:'', confirmPassword:'',
  });
  const [showPw, setShowPw] = useState(false);
  const mobile = useMobile();

  const handleGoogleSignup = async (credentialResponse) => {
    setLoading(true);
    try {
      const { data } = await googleSignup(credentialResponse.credential);
      login(data.user, data.token);
      toast.success(`Welcome to Youth Poetry, ${data.user.firstName}! 🪶`);
      navigate(afterLogin());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google signup failed');
    } finally { setLoading(false); }
  };

  const handleSendOtp = async () => {
    if (!otpEmail || !/\S+@\S+\.\S+/.test(otpEmail)) return toast.error('Enter a valid email');
    setLoading(true);
    try {
      await sendOtp(otpEmail);
      setOtpSent(true);
      setForm(f => ({ ...f, email: otpEmail }));
      toast.success('OTP sent! Check your inbox 📧');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async () => {
    if (otpValue.length !== 6) return toast.error('Enter the 6-digit OTP');
    setLoading(true);
    try {
      await verifyOtp(otpEmail, otpValue);
      setOtpVerified(true);
      setStep(1);
      toast.success('Email verified! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  // Handle OTP digit input boxes
  const handleOtpInput = (e, idx) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) return;
    const digits = otpValue.split('');
    digits[idx] = val.slice(-1);
    const newOtp = digits.join('');
    setOtpValue(newOtp);
    if (idx < 5 && val) otpInputs.current[idx + 1]?.focus();
  };

  const handleOtpKey = (e, idx) => {
    if (e.key === 'Backspace') {
      const digits = otpValue.split('');
      digits[idx] = '';
      setOtpValue(digits.join(''));
      if (idx > 0) otpInputs.current[idx - 1]?.focus();
    }
  };

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validateStep1 = () => {
    if (mobile.error) { toast.error(mobile.error); return false; }
    if (!form.firstName || !form.lastName) { toast.error('First and last name are required'); return false; }
    return true;
  };

  const validateStep2 = () => {
    const error = passwordError(form.password) || (form.password !== form.confirmPassword && 'Passwords do not match');
    if (error) {
      toast.error(error);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setLoading(true);
    try {
      const { confirmPassword, ...rest } = form;
      const { data } = await registerUser({ ...rest, mobile: mobile.number });
      login(data.user, data.token);
      toast.success('Welcome to Youth Poetry! 🪶');
      navigate(afterLogin());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0d0b1a 0%, #1a0550 50%, #0d0b1a 100%)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Nav */}
      <div style={{ padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
            <img src={Logo} alt="Youth Poetry Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span style={{ fontFamily: 'Cinzel, serif', fontSize: 17, fontWeight: 700, color: '#fff', letterSpacing: 1.5 }}>Youth Poetry</span>
        </button>
        <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '7px 16px', color: 'rgba(255,255,255,0.7)', fontSize: 13, cursor: 'pointer' }}>
          Already have an account? <strong style={{ color: '#c9a84c' }}>Login</strong>
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ width: '100%', maxWidth: 560 }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 14px', borderRadius: 999, border: '1px solid rgba(201,168,76,0.3)', background: 'rgba(201,168,76,0.07)', color: '#c9a84c', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14 }}>
              <i className="fa-solid fa-feather-pointed"></i> Create Account
            </div>
            <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: 28, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
              Join Youth Poetry
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15, fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic' }}>
              Begin your poetic journey today
            </p>
          </div>

          {/* Step indicator — 3 steps: email verify + personal + password */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 28 }}>
            {[0, 1, 2].map((s, i) => (
              <React.Fragment key={s}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: step > s ? 'linear-gradient(135deg, #059669, #10b981)' : step === s ? 'linear-gradient(135deg, #5b21b6, #7c3aed)' : 'rgba(255,255,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700,
                  color: step >= s ? '#fff' : 'rgba(255,255,255,0.3)',
                  border: step === s ? '2px solid #c9a84c' : '2px solid transparent',
                  transition: 'all 0.3s', flexShrink: 0,
                }}>
                  {step > s ? <i className="fa-solid fa-check"></i> : s === 0 ? <i className="fa-solid fa-envelope" style={{ fontSize: 11 }}></i> : s}
                </div>
                {i < 2 && (
                  <div style={{ width: 48, height: 2, background: step > s ? '#10b981' : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Card */}
          <div style={{
            background: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 22,
            padding: '32px 32px',
          }} className="signup-card">

            {/* ── Google Signup ── */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <GoogleLogin
                  onSuccess={handleGoogleSignup}
                  onError={() => toast.error('Google signup failed')}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  text="signup_with"
                  width="300"
                  cancel_on_tap_outside={false}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.12)' }} />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600, letterSpacing: 1 }}>OR SIGN UP WITH EMAIL</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.12)' }} />
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>

                {/* ── Step 0: Email OTP Verification ── */}
                {step === 0 && (
                  <>
                    <h3 style={{ color: '#fff', fontFamily: 'Cinzel, serif', fontSize: 16, marginBottom: 8 }}>Verify Your Email</h3>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 20 }}>
                      We'll send a 6-digit OTP to confirm your email is real.
                    </p>

                    {/* Email input + Send OTP */}
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>Email Address *</label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          type="email" value={otpEmail}
                          onChange={e => { setOtpEmail(e.target.value); setOtpSent(false); setOtpValue(''); }}
                          placeholder="your@email.com"
                          disabled={otpVerified}
                          style={{ flex: 1, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '10px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                        />
                        <button type="button" onClick={handleSendOtp} disabled={loading || otpVerified}
                          style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', border: 'none', borderRadius: 8, padding: '10px 16px', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', opacity: (loading || otpVerified) ? 0.6 : 1 }}>
                          {loading ? '...' : otpSent ? 'Resend' : 'Send OTP'}
                        </button>
                      </div>
                    </div>

                    {/* OTP digit boxes */}
                    {otpSent && !otpVerified && (
                      <div style={{ marginBottom: 20 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 10 }}>Enter 6-digit OTP</label>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
                          {Array.from({ length: 6 }).map((_, idx) => (
                            <input
                              key={idx}
                              ref={el => otpInputs.current[idx] = el}
                              type="text" inputMode="numeric" maxLength={1}
                              value={otpValue[idx] || ''}
                              onChange={e => handleOtpInput(e, idx)}
                              onKeyDown={e => handleOtpKey(e, idx)}
                              style={{
                                width: 44, height: 52, textAlign: 'center',
                                background: 'rgba(255,255,255,0.08)',
                                border: `2px solid ${otpValue[idx] ? '#7c3aed' : 'rgba(255,255,255,0.14)'}`,
                                borderRadius: 10, color: '#fff', fontSize: 22,
                                fontWeight: 700, outline: 'none',
                              }}
                            />
                          ))}
                        </div>
                        <button type="button" onClick={handleVerifyOtp} disabled={loading || otpValue.length < 6}
                          style={{ width: '100%', background: 'linear-gradient(135deg, #059669, #10b981)', border: 'none', borderRadius: 10, padding: '12px', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', opacity: (loading || otpValue.length < 6) ? 0.6 : 1 }}>
                          {loading ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: 7 }}></i>Verifying...</> : <><i className="fa-solid fa-shield-check" style={{ marginRight: 7 }}></i>Verify OTP</>}
                        </button>
                      </div>
                    )}

                    {otpVerified && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(5,150,105,0.12)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '12px 16px', color: '#10b981', fontSize: 14, fontWeight: 600 }}>
                        <i className="fa-solid fa-circle-check"></i>
                        Email verified! Click Next to continue.
                      </div>
                    )}
                  </>
                )}

                {/* ── Step 1: Personal Info ── */}
                {step === 1 && (
                  <>
                    <h3 style={{ color: '#fff', fontFamily: 'Cinzel, serif', fontSize: 16, marginBottom: 20 }}>Personal Information</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 14 }} className="signup-name-grid">
                      {[['firstName','First Name *'],['middleName','Middle Name'],['lastName','Last Name *']].map(([n,l]) => (
                        <div key={n}>
                          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>{l}</label>
                          <input name={n} value={form[n]} onChange={handle}
                            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{ marginBottom: 14 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}>Gender</label>
                      <div style={{ display: 'flex', gap: 10 }}>
                        {['Male','Female','Other'].map(g => (
                          <label key={g} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', padding: '7px 14px', borderRadius: 8, border: `1.5px solid ${form.gender===g ? '#7c3aed' : 'rgba(255,255,255,0.12)'}`, background: form.gender===g ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)', color: form.gender===g ? '#a78bfa' : 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: form.gender===g ? 600 : 400, transition: 'all 0.15s' }}>
                            <input type="radio" name="gender" value={g} checked={form.gender===g} onChange={handle} style={{ display: 'none' }} />
                            {g}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                      <MobileField mobile={mobile} dark />
                        <div>
                          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>Email *</label>
                          <input name="email" type="email" value={form.email} onChange={handle}
                            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                          />
                        </div>
                    </div>
                    <div style={{ marginBottom: 4 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>Pen Name</label>
                      <input name="penName" value={form.penName} onChange={handle} placeholder="Your poetic identity..."
                        style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </>
                )}

                {/* ── Step 2: Password ── */}
                {step === 2 && (
                  <>
                    <h3 style={{ color: '#fff', fontFamily: 'Cinzel, serif', fontSize: 16, marginBottom: 20 }}>Set Your Password</h3>
                    {[['password','Password *','new-password'],['confirmPassword','Confirm Password *','new-password']].map(([n,l,a]) => (
                      <div key={n} style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>{l}</label>
                        <div style={{ position: 'relative' }}>
                          <input name={n} type={showPw ? 'text' : 'password'} value={form[n]} onChange={handle} autoComplete={a}
                            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '10px 44px 10px 12px', color: '#fff', fontSize: 14, outline: 'none' }}
                          />
                          <button type="button" onClick={() => setShowPw(p => !p)}
                            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: 14 }}>
                            <i className={`fa-regular fa-eye${showPw ? '-slash' : ''}`}></i>
                          </button>
                        </div>
                      </div>
                    ))}
                    <div style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                      <i className="fa-solid fa-circle-info" style={{ marginRight: 6, color: '#c9a84c' }}></i>
                      {passwordHint}
                    </div>
                  </>
                )}

              </motion.div>

              {/* Navigation buttons */}
              <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'space-between', alignItems: 'center' }}>
                {step > 0 ? (
                  <button type="button" onClick={() => setStep(s => s - 1)}
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '11px 20px', color: 'rgba(255,255,255,0.7)', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <i className="fa-solid fa-arrow-left"></i> Back
                  </button>
                ) : <div />}

                {step === 0 && (
                  <button type="button"
                    onClick={() => { if (!otpVerified) return toast.error('Please verify your email first'); setStep(1); }}
                    style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', border: 'none', borderRadius: 10, padding: '11px 28px', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 4px 16px rgba(91,33,182,0.4)', opacity: otpVerified ? 1 : 0.5 }}>
                    Next <i className="fa-solid fa-arrow-right"></i>
                  </button>
                )}

                {step === 1 && (
                  <button type="button"
                    onClick={() => { if (!validateStep1()) return; setStep(2); }}
                    style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', border: 'none', borderRadius: 10, padding: '11px 28px', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 4px 16px rgba(91,33,182,0.4)' }}>
                    Next <i className="fa-solid fa-arrow-right"></i>
                  </button>
                )}

                {step === 2 && (
                  <button type="submit" disabled={loading}
                    style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c96d)', border: 'none', borderRadius: 10, padding: '11px 28px', color: '#1a0550', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 4px 16px rgba(201,168,76,0.35)', opacity: loading ? 0.7 : 1 }}>
                    {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Creating...</> : <><i className="fa-solid fa-feather-pointed"></i> Create Account</>}
                  </button>
                )}
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
