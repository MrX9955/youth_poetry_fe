import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import { uploadImage } from '../utils/api';

export default function UploadImagePage() {
  const [file, setFile]       = useState(null);
  const [title, setTitle]     = useState('');
  const [tags, setTags]       = useState('');
  const [drag, setDrag]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState('');
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) return toast.error('Only image files allowed');
    if (f.size > 10 * 1024 * 1024)   return toast.error('Image too large — max 10MB');
    setFile(f);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target.result);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); };

  const handleSubmit = async () => {
    if (!file) return toast.error('Please select an image');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (title) fd.append('title', title);
      if (tags)  fd.append('tags', tags);
      await uploadImage(fd);
      toast.success('Image published! 🖼️');
      setFile(null); setPreview(''); setTitle(''); setTags('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <PageLayout title="Upload Image" icon="fa-regular fa-image">
      <div style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="upload-two-col">
          <div>
            <label className="form-label">Image Title</label>
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Title of your visual poetry" />
          </div>
          <div>
            <label className="form-label">Tags</label>
            <input className="form-input" value={tags} onChange={e => setTags(e.target.value)} placeholder="calligraphy, art, poetry" />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!preview ? (
            <motion.div
              key="drop"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`upload-area${drag ? ' drag-over' : ''}`}
              style={{ minHeight: 360 }}
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
            >
              <motion.div className="upload-icon" animate={{ scale: drag ? 1.15 : 1 }} style={{ background: 'rgba(3,105,161,0.1)' }}>
                <i className="fa-regular fa-image" style={{ color: '#0369a1' }}></i>
              </motion.div>
              <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>Upload Your Image Expression</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Drag &amp; drop or <span style={{ color: 'var(--purple)', fontWeight: 600 }}>browse</span></div>
              <div style={{ fontSize: 12, color: 'var(--text-light)', background: 'var(--gray-100)', borderRadius: 6, padding: '4px 12px' }}>
                JPG · PNG · GIF · WEBP · Max 10MB
              </div>
              <input ref={inputRef} type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }} />
            </motion.div>
          ) : (
            <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'relative', textAlign: 'center' }}>
              <img src={preview} alt="Preview"
                style={{ maxWidth: '100%', maxHeight: 500, borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', objectFit: 'contain', margin: '0 auto' }}
              />
              <button
                onClick={() => { setFile(null); setPreview(''); }}
                style={{ position: 'absolute', top: 12, right: 12, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <i className="fa-solid fa-xmark"></i> Remove
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {file && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', background: 'rgba(3,105,161,0.07)', borderRadius: 8, fontSize: 13, color: '#0369a1' }}>
            <i className="fa-regular fa-image"></i>
            <strong>{file.name}</strong>
            <span>({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          {file && (
            <button className="btn btn-ghost" onClick={() => { setFile(null); setPreview(''); }}>
              <i className="fa-solid fa-trash"></i> Clear
            </button>
          )}
          <motion.button
            className="btn btn-submit"
            onClick={handleSubmit}
            disabled={loading || !file}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          >
            {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Uploading...</> : <><i className="fa-solid fa-cloud-arrow-up"></i> Publish Image</>}
          </motion.button>
        </div>
      </div>
    </PageLayout>
  );
}
