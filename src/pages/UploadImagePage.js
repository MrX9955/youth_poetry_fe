import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import { uploadImage } from '../utils/api';

const MAX_FILES = 10;
const MAX_SIZE  = 10 * 1024 * 1024; // 10 MB

function fileKey(f) {
  return `${f.name}::${f.size}::${f.lastModified}`;
}

function getRatio(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload  = () => { URL.revokeObjectURL(url); resolve(img.naturalWidth / img.naturalHeight); };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

function ratioWarning(ratio, format) {
  if (ratio === null) return false;
  const target = format === '1:1' ? 1 : 4 / 5;
  return Math.abs(ratio - target) / target > 0.05;
}

export default function UploadImagePage() {
  const [images,  setImages]  = useState([]); // [{file, preview, ratio}]
  const [title,   setTitle]   = useState('');
  const [tags,    setTags]    = useState('');
  const [format,  setFormat]  = useState('1:1');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const inputRef = useRef(null);

  const addFiles = async (fileList) => {
    const incoming = Array.from(fileList);
    const existing = new Set(images.map(i => fileKey(i.file)));

    const valid = [];
    for (const f of incoming) {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name}: only image files allowed`); continue; }
      if (f.size > MAX_SIZE)            { toast.error(`${f.name}: exceeds 10 MB limit`); continue; }
      if (existing.has(fileKey(f)))     continue; // deduplicate
      valid.push(f);
    }

    if (valid.length === 0) return;

    const combined = images.length + valid.length;
    const allowed  = valid.slice(0, MAX_FILES - images.length);
    if (combined > MAX_FILES) {
      toast('Only the first 10 images are accepted.', { icon: '⚠️' });
    }

    const newEntries = await Promise.all(
      allowed.map(async (f) => {
        const preview = await new Promise((res) => {
          const reader = new FileReader();
          reader.onload = (e) => res(e.target.result);
          reader.readAsDataURL(f);
        });
        const ratio = await getRatio(f);
        return { file: f, preview, ratio };
      })
    );

    setImages(prev => [...prev, ...newEntries]);
  };

  const removeImage = (idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleInputChange = (e) => addFiles(e.target.files);

  const handleDrop = (e) => {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (images.length === 0) return toast.error('Please select at least one image');
    setLoading(true);
    try {
      for (let i = 0; i < images.length; i++) {
        setProgress(`Uploading ${i + 1} of ${images.length}...`);
        const fd = new FormData();
        fd.append('file', images[i].file);
        if (title) fd.append('title', title);
        if (tags)  fd.append('tags',  tags);
        await uploadImage(fd);
      }
      toast.success(`${images.length} image${images.length > 1 ? 's' : ''} published! 🖼️`);
      setImages([]); setTitle(''); setTags(''); setFormat('1:1');
    } catch (err) {
      toast.error(`Image ${progress.match(/\d+/)?.[0] || '?'} failed: ${err.response?.data?.message || 'Upload failed'}`);
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  return (
    <PageLayout title="Upload Image" icon="fa-regular fa-image">
      <div style={{ maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Title / Tags / Format row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 14, alignItems: 'end' }} className="upload-two-col">
          <div>
            <label className="form-label">Image Title</label>
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Title for all images" />
          </div>
          <div>
            <label className="form-label">Tags</label>
            <input className="form-input" value={tags} onChange={e => setTags(e.target.value)} placeholder="calligraphy, art, poetry" />
          </div>
          <div>
            <label className="form-label">Format</label>
            <select
              className="form-input"
              value={format}
              onChange={e => setFormat(e.target.value)}
              style={{ cursor: 'pointer' }}
            >
              <option value="1:1">1:1 Square</option>
              <option value="4:5">4:5 Portrait</option>
            </select>
          </div>
        </div>

        {/* Drop zone */}
        <div
          className={`upload-area${images.length > 0 ? '' : ''}`}
          style={{ minHeight: 160, cursor: 'pointer' }}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          role="button" tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        >
          <div className="upload-icon" style={{ background: 'rgba(3,105,161,0.1)' }}>
            <i className="fa-regular fa-images" style={{ color: '#0369a1' }}></i>
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
            {images.length > 0 ? `${images.length} image${images.length > 1 ? 's' : ''} selected — click to add more` : 'Upload Images (up to 10)'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Drag &amp; drop or <span style={{ color: 'var(--purple)', fontWeight: 600 }}>browse</span></div>
          <div style={{ fontSize: 12, color: 'var(--text-light)', background: 'var(--gray-100)', borderRadius: 6, padding: '4px 12px' }}>
            JPG · PNG · GIF · WEBP · Max 10MB each
          </div>
          <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleInputChange} style={{ display: 'none' }} />
        </div>

        {/* Grid preview */}
        {images.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {images.map((img, idx) => {
              const warn = ratioWarning(img.ratio, format);
              return (
                <motion.div
                  key={fileKey(img.file)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    position: 'relative',
                    border: `1.5px solid ${warn ? '#f59e0b' : 'var(--gray-200)'}`,
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    background: 'var(--white)',
                  }}
                >
                  <img
                    src={img.preview}
                    alt={img.file.name}
                    style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }}
                  />
                  {warn && (
                    <div style={{
                      position: 'absolute', top: 6, left: 6,
                      background: '#f59e0b', color: '#fff',
                      fontSize: 10, fontWeight: 700,
                      borderRadius: 4, padding: '2px 6px',
                    }}>
                      Ratio mismatch
                    </div>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                    style={{
                      position: 'absolute', top: 6, right: 6,
                      background: '#dc2626', color: '#fff',
                      border: 'none', borderRadius: '50%',
                      width: 22, height: 22, cursor: 'pointer',
                      fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      lineHeight: 1,
                    }}
                    aria-label={`Remove ${img.file.name}`}
                  >
                    ×
                  </button>
                  <div style={{
                    padding: '4px 8px',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    borderTop: '1px solid var(--gray-200)',
                  }}>
                    {img.file.name}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, alignItems: 'center' }}>
          {loading && progress && (
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{progress}</span>
          )}
          {images.length > 0 && !loading && (
            <button className="btn btn-ghost" onClick={() => setImages([])}>
              <i className="fa-solid fa-trash"></i> Clear All
            </button>
          )}
          <motion.button
            className="btn btn-submit"
            onClick={handleSubmit}
            disabled={loading || images.length === 0}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          >
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin"></i> {progress || 'Uploading...'}</>
              : <><i className="fa-solid fa-cloud-arrow-up"></i> Publish {images.length > 0 ? `${images.length} ` : ''}Image{images.length !== 1 ? 's' : ''}</>
            }
          </motion.button>
        </div>

      </div>
    </PageLayout>
  );
}
