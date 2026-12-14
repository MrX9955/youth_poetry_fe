import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { submitFeedback, submitReport } from '../utils/api';

const REASONS = [
  'Inappropriate content',
  'Spam or misleading',
  'Hate speech',
  'Copyright violation',
  'Harassment',
  'Other',
];

export default function ReportFeedbackModal({ onClose, contentId, contentType }) {
  const [tab, setTab] = useState('feedback');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ subject: '', message: '', rating: 5, reason: '', description: '' });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    if (tab === 'feedback' && !form.message) return toast.error('Please write your feedback message');
    if (tab === 'report' && !form.reason) return toast.error('Please select a reason');
    setLoading(true);
    try {
      if (tab === 'feedback') {
        await submitFeedback({ subject: form.subject, message: form.message, rating: form.rating });
        toast.success('Thank you for your feedback! 🙏');
      } else {
        await submitReport({
          contentType: contentType || 'post',
          contentId: contentId || '000000000000000000000000',
          reason: form.reason,
          description: form.description,
        });
        toast.success('Report submitted. Our team will review it shortly.');
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal-box"
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
          onClick={e => e.stopPropagation()}
        >
          <div className="modal-title">
            <span className="font-cinzel" style={{ fontSize: 18 }}>
              {tab === 'feedback' ? '💬 Send Feedback' : '🚩 Submit Report'}
            </span>
            <button className="modal-close" onClick={onClose} aria-label="Close"><i className="fa-solid fa-xmark"></i></button>
          </div>

          {/* Tabs */}
          <div className="tab-bar" style={{ marginBottom: 24 }}>
            <button className={`tab-btn${tab === 'feedback' ? ' active' : ''}`} onClick={() => setTab('feedback')}>
              <i className="fa-regular fa-comment-dots"></i> Feedback
            </button>
            <button className={`tab-btn${tab === 'report' ? ' active' : ''}`} onClick={() => setTab('report')}>
              <i className="fa-solid fa-flag"></i> Report
            </button>
          </div>

          <AnimatePresence mode="wait">
            {tab === 'feedback' ? (
              <motion.div key="feedback"
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.2 }}
              >
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input className="form-input" name="subject" value={form.subject} onChange={handle} placeholder="What's this about?" />
                </div>
                <div className="form-group">
                  <label className="form-label">Message <span style={{ color: 'var(--red)' }}>*</span></label>
                  <textarea className="form-textarea" name="message" value={form.message} onChange={handle} placeholder="Share your thoughts with us..." rows={4} />
                </div>
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    {[1,2,3,4,5].map(n => (
                      <button key={n}
                        type="button"
                        onClick={() => setForm({ ...form, rating: n })}
                        style={{ fontSize: 24, background: 'none', border: 'none', cursor: 'pointer', filter: n <= form.rating ? 'none' : 'grayscale(1) opacity(0.4)', transition: 'all 0.15s', transform: n <= form.rating ? 'scale(1.1)' : 'scale(1)' }}
                      >⭐</button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="report"
                initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <div className="form-group">
                  <label className="form-label">Reason <span style={{ color: 'var(--red)' }}>*</span></label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                    {REASONS.map(r => (
                      <label key={r}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '10px 14px', borderRadius: 8, border: `1.5px solid ${form.reason === r ? 'var(--red)' : 'var(--gray-200)'}`, background: form.reason === r ? 'var(--red-light)' : 'var(--white)', transition: 'all 0.15s' }}
                      >
                        <input type="radio" name="reason" value={r} checked={form.reason === r} onChange={handle} style={{ accentColor: 'var(--red)' }} />
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{r}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Additional Details</label>
                  <textarea className="form-textarea" name="description" value={form.description} onChange={handle} placeholder="Describe the issue in more detail..." rows={3} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 4, padding: '12px' }}
            onClick={submit}
            disabled={loading}
          >
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin"></i> Submitting...</>
              : <><i className={tab === 'feedback' ? 'fa-solid fa-paper-plane' : 'fa-solid fa-flag'}></i> {tab === 'feedback' ? 'Send Feedback' : 'Submit Report'}</>
            }
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
