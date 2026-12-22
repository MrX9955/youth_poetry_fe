import React, { useState, useEffect } from 'react';
import { Pencil, Camera } from 'lucide-react';
import './ProfilePage.css';
import MobileField, { useMobile } from '../components/MobileField';
import { passwordError, passwordHint } from '../utils/password';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Navigate, useLocation } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../utils/api';

export default function ProfilePage() {
  const { hash } = useLocation();
  const { user, logout } = useAuth();
  const [tab, setTab]             = useState('profile');
  const [loading, setLoading]     = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState('');
  const avatarPreview = editing && preview ? preview : user?.avatar;
  useEffect(() => {
    if (!avatarFile) return;
    const url = URL.createObjectURL(avatarFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  function closeEditor() {
    setEditing(false);
    setAvatarFile(null);
    setPreview('');
  }
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ curr: false, new: false, conf: false });

  const handlePwChange = (e) => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

  const handleAvatarChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) return toast.error('Please select an image');
    setAvatarFile(f);
  };

  const handlePasswordChange = async () => {
    if (!pwForm.newPassword) return toast.error('Enter new password');
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');
    const error = passwordError(pwForm.newPassword);
    if (error) return toast.error(error);
    setLoading(true);
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const getInitial = () => (user?.penName || user?.firstName || 'U')[0].toUpperCase();

  if (hash === '#accounts') return <Navigate replace to="/switch-account" />;

  return (
    <PageLayout title="My Profile" icon="fa-regular fa-user">
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        {/* Avatar section */}
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, var(--deep-purple) 0%, var(--purple) 100%)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 32px',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            marginBottom: 28,
            position: 'relative',
            overflow: 'hidden',
          }}
          className="profile-banner"
        >
          <div style={{ position: 'absolute', right: -20, top: -20, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <div style={{ width: 88, height: 88, borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--gold)', background: 'var(--purple-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                {avatarPreview
                  ? <img src={avatarPreview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ color: '#fff', fontSize: 32, fontWeight: 700, fontFamily: 'Cinzel, serif' }}>{getInitial()}</span>
                }
              </div>
              {editing && tab === 'profile' && <label title="Change profile photo" style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid #fff', fontSize: 12, color: 'var(--deep-purple)', fontWeight: 700 }}>
                <Camera size={16} aria-hidden="true" />
                <input aria-label="Change profile photo" disabled={loading} type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
              </label>}
            </div>
          </div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 4 }}>
              {user?.penName || `${user?.firstName} ${user?.lastName}`}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}>{user?.email}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user?.isGoogleUser && (
                <span style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', fontSize: 11, padding: '3px 10px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <i className="fa-brands fa-google"></i> Google Account
                </span>
              )}
              <span style={{ background: 'rgba(201,168,76,0.2)', color: 'var(--gold-light)', fontSize: 11, padding: '3px 10px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 5 }}>
                <i className="fa-solid fa-feather-pointed"></i> Poet
              </span>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="tab-bar">
          <button className={`tab-btn${tab === 'profile' ? ' active' : ''}`} onClick={() => setTab('profile')}>
            <i className="fa-regular fa-id-card"></i> Profile Info
          </button>
          <button className={`tab-btn${tab === 'password' ? ' active' : ''}`} disabled={loading} onClick={() => { closeEditor(); setTab('password'); }}>
            <i className="fa-solid fa-lock"></i> Change Password
          </button>
        </div>

        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {tab === 'profile' ? (
            <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', padding: '28px', boxShadow: 'var(--shadow-xs)' }}>
              {editing ? (
                <ProfileEditor avatarFile={avatarFile} loading={loading} setLoading={setLoading} close={closeEditor} />
              ) : (
                <div className="profile-summary">
                  <div className="profile-summary-top">
                    <h2>Personal details</h2>
                    <button className="btn btn-primary" onClick={() => setEditing(true)}>
                      <Pencil size={16} aria-hidden="true" /> Edit Profile
                    </button>
                  </div>
                  <dl>
                    {[
                      ['First Name', user.firstName], ['Middle Name', user.middleName],
                      ['Last Name', user.lastName], ['Pen Name', user.penName],
                      ['Mobile number', user.mobile], ['Gender', user.gender],
                    ].map(([label,value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value || <span>Not set</span>}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          ) : (
            <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', padding: '28px', boxShadow: 'var(--shadow-xs)' }}>
              {user?.isGoogleUser ? (
                <div style={{ background: 'var(--purple-faint)', border: '1px solid rgba(91,33,182,0.15)', borderRadius: 12, padding: 20, color: 'var(--purple)', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <i className="fa-brands fa-google" style={{ fontSize: 20, marginTop: 2 }}></i>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>Google Account</div>
                    <div style={{ fontSize: 13, opacity: 0.8 }}>You signed in with Google. Manage your password at myaccount.google.com</div>
                  </div>
                </div>
              ) : (
                <>
                  {[
                    ['currentPassword','Current Password','curr'],
                    ['newPassword','New Password','new'],
                    ['confirmPassword','Confirm New Password','conf'],
                  ].map(([name, label, key]) => (
                    <div key={name} className="form-group">
                      <label className="form-label">{label}</label>
                      <div style={{ position: 'relative' }}>
                        <input className="form-input" type={showPw[key] ? 'text' : 'password'} name={name} value={pwForm[name]} onChange={handlePwChange} style={{ paddingRight: 44 }} />
                        <button type="button" onClick={() => setShowPw(p => ({ ...p, [key]: !p[key] }))}
                          style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14 }}>
                          <i className={`fa-regular fa-eye${showPw[key] ? '-slash' : ''}`}></i>
                        </button>
                      </div>
                    </div>
                  ))}
                  <p style={{ fontSize: 13, marginBottom: 16 }}>{passwordHint}</p>
                  <motion.button className="btn btn-primary" onClick={handlePasswordChange} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                    {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Updating...</> : <><i className="fa-solid fa-lock"></i> Update Password</>}
                  </motion.button>
                </>
              )}
            </div>
          )}
        </motion.div>
        <button className="btn btn-ghost" style={{ marginTop: 18, color: 'var(--red)' }} onClick={logout}>
          <i className="fa-solid fa-right-from-bracket" /> Sign Out
        </button>
      </div>
    </PageLayout>
  );
}

function ProfileEditor({ avatarFile, loading, setLoading, close }) {
  const { user, updateUser } = useAuth();
  const mobile = useMobile(user?.mobile);
  const [form, setForm] = useState({
    firstName: user?.firstName || '', middleName: user?.middleName || '',
    lastName: user?.lastName || '', penName: user?.penName || '',
    gender: user?.gender || '',
  });
  const handleChange   = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleProfileSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) return toast.error('First and last name are required');
    if (mobile.error) return toast.error(mobile.error);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('mobile', mobile.number);
      Object.entries(form).forEach(([k, v]) => { if (v || k === 'middleName') fd.append(k, v.trim()); });
      if (avatarFile) fd.append('avatar', avatarFile);
      const { data } = await updateProfile(fd);
      updateUser(data.user);
      close();
      toast.success('Profile updated! ✨');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <fieldset className="profile-editor" disabled={loading}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 }} className="profile-three-col">
        {[['firstName','First Name'],['middleName','Middle Name'],['lastName','Last Name']].map(([n,l]) => (
          <div key={n} className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">{l}</label>
            <input className="form-input" name={n} value={form[n]} onChange={handleChange} />
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }} className="profile-two-col">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Pen Name</label>
          <input className="form-input" name="penName" value={form.penName} onChange={handleChange} placeholder="Your poetic identity" />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <MobileField mobile={mobile} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Gender</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
          {['Male','Female','Other'].map(g => (
            <label key={g} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14, padding: '8px 16px', borderRadius: 8, border: `1.5px solid ${form.gender === g ? 'var(--purple)' : 'var(--gray-200)'}`, background: form.gender === g ? 'var(--purple-pale)' : 'transparent', transition: 'all 0.15s', color: form.gender === g ? 'var(--purple)' : 'var(--text-primary)', fontWeight: form.gender === g ? 600 : 400 }}>
              <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={handleChange} style={{ accentColor: 'var(--purple)' }} />
              {g}
            </label>
          ))}
        </div>
      </div>
      <div className="profile-editor-actions">
        <motion.button className="btn btn-primary" onClick={handleProfileSave} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</> : <><i className="fa-regular fa-floppy-disk"></i> Save Changes</>}
        </motion.button>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
      </div>
    </fieldset>
  );
}
