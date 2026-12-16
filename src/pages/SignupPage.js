import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { registerUser } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';

const DOC_TYPES = ['AADHAR CARD','SCHOOL ID','PAN CARD','RATION CARD','VOTER ID','ANY GOVT PROOF'];

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [docFile, setDocFile] = useState(null);
  const [step, setStep]       = useState(1);
  const [form, setForm] = useState({
    firstName:'', middleName:'', lastName:'',
    gender:'', mobile:'', email:'', penName:'',
    password:'', confirmPassword:'', documentType:'',
  });
  const [showPw, setShowPw] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validateStep1 = () => {
    if (!form.firstName || !form.lastName) return toast.error('First and last name are required') || false;
    if (!form.email) return toast.error('Email is required') || false;
    if (!/\S+@\S+\.\S+/.test(form.email)) return toast.error('Invalid email address') || false;
    return true;
  };

  const validateStep2 = () => {
    if (!form.password) return toast.error('Password is required') || false;
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters') || false;
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match') || false;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setLoading(true);
    try {
      let payload;
      if (docFile) {
        const fd = new FormData();
        Object.entries(form).forEach(([k,v]) => { if (k !== 'confirmPassword' && v) fd.append(k, v); });
        fd.append('document', docFile);
        payload = fd;
      } else {
        const { confirmPassword, ...rest } = form;
        payload = rest;
      }
      const { data } = await registerUser(payload);
      login(data.user, data.token);
      toast.success('Welcome to Youth Poetry! 🪶');
      navigate('/home');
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

          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 28 }}>
            {[1,2,3].map((s, i) => (
              <React.Fragment key={s}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: step >= s ? 'linear-gradient(135deg, #5b21b6, #7c3aed)' : 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: step >= s ? '#fff' : 'rgba(255,255,255,0.3)', border: step === s ? '2px solid #c9a84c' : '2px solid transparent', transition: 'all 0.3s', flexShrink: 0 }}>
                  {step > s ? <i className="fa-solid fa-check"></i> : s}
                </div>
                {i < 2 && <div style={{ width: 48, height: 2, background: step > s ? 'var(--purple)' : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />}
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
            <form onSubmit={handleSubmit}>
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>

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
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }} className="signup-two-col">
                      {[['mobile','Mobile','tel'],['email','Email *','email']].map(([n,l,t]) => (
                        <div key={n}>
                          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>{l}</label>
                          <input name={n} type={t} value={form[n]} onChange={handle}
                            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{ marginBottom: 4 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 5 }}>Pen Name</label>
                      <input name="penName" value={form.penName} onChange={handle} placeholder="Your poetic identity..."
                        style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '9px 12px', color: '#fff', fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </>
                )}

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
                      Password must be at least 6 characters long.
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h3 style={{ color: '#fff', fontFamily: 'Cinzel, serif', fontSize: 16, marginBottom: 8 }}>Identity Verification</h3>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 20 }}>Upload a valid government ID (optional but recommended for account security).</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 16 }} className="signup-doc-grid">
                      {DOC_TYPES.map(d => (
                        <label key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, border: `1.5px solid ${form.documentType===d ? '#7c3aed' : 'rgba(255,255,255,0.1)'}`, background: form.documentType===d ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', color: form.documentType===d ? '#a78bfa' : 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: form.documentType===d ? 600 : 400, transition: 'all 0.15s' }}>
                          <input type="radio" name="documentType" value={d} checked={form.documentType===d} onChange={handle} style={{ display: 'none' }} />
                          {d}
                        </label>
                      ))}
                    </div>
                    <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, border: '2px dashed rgba(255,255,255,0.15)', borderRadius: 12, padding: '24px', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: 13, background: 'rgba(255,255,255,0.03)', transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'; e.currentTarget.style.color = '#a78bfa'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
                    >
                      <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: 28, color: docFile ? '#059669' : undefined }}></i>
                      <span>{docFile ? <strong style={{ color: '#4ade80' }}>{docFile.name}</strong> : 'Click to upload document'}</span>
                      <span style={{ fontSize: 11 }}>JPG, PNG, PDF · Max 5MB</span>
                      <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={e => setDocFile(e.target.files[0])} style={{ display: 'none' }} />
                    </label>
                  </>
                )}
              </motion.div>

              {/* Navigation buttons */}
              <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'space-between', alignItems: 'center' }}>
                {step > 1 ? (
                  <button type="button" onClick={() => setStep(s => s - 1)}
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '11px 20px', color: 'rgba(255,255,255,0.7)', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <i className="fa-solid fa-arrow-left"></i> Back
                  </button>
                ) : <div />}

                {step < 3 ? (
                  <button type="button"
                    onClick={() => { if (step === 1 && !validateStep1()) return; if (step === 2 && !validateStep2()) return; setStep(s => s + 1); }}
                    style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', border: 'none', borderRadius: 10, padding: '11px 28px', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 4px 16px rgba(91,33,182,0.4)' }}>
                    Next <i className="fa-solid fa-arrow-right"></i>
                  </button>
                ) : (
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
