import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import { uploadPDF } from '../utils/api';

export default function UploadPDFPage() {
  const [file, setFile]           = useState(null);
  const [title, setTitle]         = useState('');
  const [tags, setTags]           = useState('');
  const [drag, setDrag]           = useState(false);
  const [loading, setLoading]     = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf') return toast.error('Only PDF files are allowed');
    if (f.size > 20 * 1024 * 1024)   return toast.error('File too large — max 20MB');
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const handleDrop = (e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); };

  const handleSubmit = async () => {
    if (!file) return toast.error('Please select a PDF');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (title) fd.append('title', title);
      if (tags)  fd.append('tags', tags);
      await uploadPDF(fd);
      toast.success('PDF published! 📄');
      setFile(null); setPreviewUrl(''); setTitle(''); setTags('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <PageLayout title="Upload PDF" icon="fa-regular fa-file-pdf">
      <div style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Meta fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="upload-two-col">
          <div>
            <label className="form-label">PDF Title</label>
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Give your PDF a title" />
          </div>
          <div>
            <label className="form-label">Tags</label>
            <input className="form-input" value={tags} onChange={e => setTags(e.target.value)} placeholder="poetry, ghazal, collection" />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!previewUrl ? (
            <motion.div
              key="drop"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`upload-area${drag ? ' drag-over' : ''}`}
              style={{ minHeight: 360 }}
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              aria-label="Upload PDF"
              onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
            >
              <motion.div className="upload-icon" animate={{ scale: drag ? 1.15 : 1 }} style={{ background: 'rgba(220,38,38,0.1)' }}>
                <i className="fa-regular fa-file-pdf" style={{ color: '#dc2626' }}></i>
              </motion.div>
              <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>Upload Your PDF Expression</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Drag &amp; drop or <span style={{ color: 'var(--purple)', fontWeight: 600 }}>browse files</span></div>
              <div style={{ fontSize: 12, color: 'var(--text-light)', background: 'var(--gray-100)', borderRadius: 6, padding: '4px 12px' }}>
                PDF only · Max 20MB
              </div>
              <input ref={inputRef} type="file" accept=".pdf" onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }} />
            </motion.div>
          ) : (
            <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'relative' }}>
              <iframe
                src={`https://docs.google.com/viewer?url=${encodeURIComponent(previewUrl)}&embedded=true`}
                title="PDF Preview"
                style={{ width: '100%', height: 500, borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)' }}
              />
              <button
                onClick={() => { setFile(null); setPreviewUrl(''); }}
                style={{ position: 'absolute', top: 12, right: 12, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <i className="fa-solid fa-xmark"></i> Remove
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {file && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', background: 'var(--red-light)', borderRadius: 8, fontSize: 13, color: '#991b1b' }}>
            <i className="fa-regular fa-file-pdf"></i>
            <strong>{file.name}</strong>
            <span style={{ color: '#dc2626' }}>({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          {file && (
            <button className="btn btn-ghost" onClick={() => { setFile(null); setPreviewUrl(''); }}>
              <i className="fa-solid fa-trash"></i> Clear
            </button>
          )}
          <motion.button
            className="btn btn-submit"
            onClick={handleSubmit}
            disabled={loading || !file}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          >
            {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Uploading...</> : <><i className="fa-solid fa-cloud-arrow-up"></i> Publish PDF</>}
          </motion.button>
        </div>
      </div>
    </PageLayout>
  );
}
