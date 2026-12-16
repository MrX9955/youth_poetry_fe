import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import { uploadVideo } from '../utils/api';

export default function UploadVideoPage() {
  const [file, setFile]         = useState(null);
  const [title, setTitle]       = useState('');
  const [description, setDesc]  = useState('');
  const [tags, setTags]         = useState('');
  const [drag, setDrag]         = useState(false);
  const [loading, setLoading]   = useState(false);
  const [preview, setPreview]   = useState('');
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith('video/')) return toast.error('Only video files allowed');
    if (f.size > 100 * 1024 * 1024)   return toast.error('Video too large — max 100MB');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); };

  const handleSubmit = async () => {
    if (!file)          return toast.error('Please select a video');
    if (!title.trim())  return toast.error('Please add a title');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('video', file);
      fd.append('title', title);
      if (description) fd.append('description', description);
      if (tags)        fd.append('tags', tags);
      await uploadVideo(fd);
      toast.success('Short video published! 🎬');
      setFile(null); setPreview(''); setTitle(''); setDesc(''); setTags('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <PageLayout title="Create Short Video" icon="fa-solid fa-film">
      <div style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Info banner */}
        <div style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)', borderRadius: 10, padding: '12px 18px', fontSize: 13, color: '#065f46', display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fa-solid fa-circle-info" style={{ color: '#059669' }}></i>
          Share your spoken word, recitation, or poetry performance as a short video (MP4, MOV, AVI · max 100MB)
        </div>

        {/* Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="upload-two-col">
          <div>
            <label className="form-label">Video Title <span style={{ color: 'var(--red)' }}>*</span></label>
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Name your short video" />
          </div>
          <div>
            <label className="form-label">Tags</label>
            <input className="form-input" value={tags} onChange={e => setTags(e.target.value)} placeholder="spoken word, poetry" />
          </div>
        </div>
        <div>
          <label className="form-label">Description</label>
          <textarea className="form-textarea" rows={2} value={description} onChange={e => setDesc(e.target.value)} placeholder="Brief description of your video..." />
        </div>

        {/* Upload / Preview */}
        <AnimatePresence mode="wait">
          {!preview ? (
            <motion.div
              key="drop"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`upload-area${drag ? ' drag-over' : ''}`}
              style={{ minHeight: 320 }}
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
            >
              <motion.div className="upload-icon" animate={{ scale: drag ? 1.15 : 1 }} style={{ background: 'rgba(5,150,105,0.1)' }}>
                <i className="fa-solid fa-video" style={{ color: '#059669' }}></i>
              </motion.div>
              <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>Upload Short Video</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Drag &amp; drop or <span style={{ color: 'var(--purple)', fontWeight: 600 }}>browse</span></div>
              <div style={{ fontSize: 12, color: 'var(--text-light)', background: 'var(--gray-100)', borderRadius: 6, padding: '4px 12px' }}>
                MP4 · MOV · AVI · WEBM · Max 100MB
              </div>
              <input ref={inputRef} type="file" accept="video/*" onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }} />
            </motion.div>
          ) : (
            <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'relative' }}>
              <video src={preview} controls
                style={{ width: '100%', maxHeight: 440, borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)', background: '#000' }}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', background: 'rgba(5,150,105,0.07)', borderRadius: 8, fontSize: 13, color: '#065f46' }}>
            <i className="fa-solid fa-film"></i>
            <strong>{file.name}</strong>
            <span>({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
          </div>
        )}

        {loading && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ background: 'var(--purple-pale)', border: '1px solid rgba(91,33,182,0.2)', borderRadius: 10, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: 'var(--purple)' }}
          >
            <i className="fa-solid fa-spinner fa-spin"></i>
            Uploading to cloud... Large videos may take a moment. Please don't close this tab.
          </motion.div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          {file && !loading && (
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
            {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> Publishing...</> : <><i className="fa-solid fa-cloud-arrow-up"></i> Publish Video</>}
          </motion.button>
        </div>
      </div>
    </PageLayout>
  );
}
