import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PageLayout from '../components/PageLayout';
import { createTextPost } from '../utils/api';

/** Split text into pages of `linesPerPage` visual lines. */
function paginateContent(text, linesPerPage = 15) {
  const lines = text.split('\n');
  const pages = [];
  let current = [];
  let usedLines = 0;

  for (const line of lines) {
    const visualLines = line.length === 0 ? 1 : Math.ceil(line.length / 42);
    if (usedLines + visualLines > linesPerPage && current.length > 0) {
      pages.push(current.join('\n'));
      current = [line];
      usedLines = visualLines;
    } else {
      current.push(line);
      usedLines += visualLines;
    }
  }
  if (current.length > 0) pages.push(current.join('\n'));
  return pages.length > 0 ? pages : [''];
}

export default function WriteTextPage() {
  const {user} = useAuth();
  const draftKey = 'yp_draft_'+user._id;
  const [kind, setKind] = useState('Poem');
  const [title,        setTitle]        = useState('');
  const [content,      setContent]      = useState('');
  const [tags,         setTags]         = useState('');
  const [loading,      setLoading]      = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [charCount,    setCharCount]    = useState(0);
  const [previewPage,  setPreviewPage]  = useState(1);
  const [loadingLabel, setLoadingLabel] = useState('');

  // Load draft
  useEffect(() => {
    const d = localStorage.getItem(draftKey);
    if (d) {
      const p = JSON.parse(d);
      setTitle(p.title || '');
      setContent(p.content || '');
      setTags(p.tags || '');
      setKind(p.kind || 'Poem');
      setCharCount((p.content || '').length);
    }
  }, [draftKey]);

  const handleContentChange = (e) => {
    const val = e.target.value;
    setContent(val);
    setCharCount(val.length);
    setSaved(false);
    // Clamp preview page
    const pages = paginateContent(val);
    setPreviewPage(p => Math.min(p, pages.length));
  };

  const handleSave = () => {
    localStorage.setItem(draftKey, JSON.stringify({ title, content, tags, kind }));
    setSaved(true);
    toast.success('Draft saved!');
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSubmit = async () => {
    if (!content.trim()) return toast.error('Please write something first');
    setLoading(true);
    const pages = paginateContent(content);
    const M = pages.length;
    let i = 0;
    try {
      for (; i < M; i++) {
        setLoadingLabel(M > 1 ? `Publishing page ${i + 1} of ${M}...` : 'Publishing...');
        const pageTitle = M === 1
          ? title
          : title
            ? `${title} (Page ${i + 1} of ${M})`
            : `(Page ${i + 1} of ${M})`;
        await createTextPost({ title: pageTitle, content: pages[i], tags: [kind, tags].filter(Boolean).join(',') });
      }
      toast.success(M > 1 ? `Published ${M} pages! 🪶` : 'Published! 🪶');
      setTitle(''); setContent(''); setTags(''); setCharCount(0); setPreviewPage(1);
      localStorage.removeItem(draftKey);
    } catch (err) {
      toast.error(`Failed on page ${i + 1} of ${M}: ${err.response?.data?.message || 'Network error'}`);
    } finally {
      setLoading(false);
      setLoadingLabel('');
    }
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const pages     = paginateContent(content);
  const M         = pages.length;
  const clampedPage = Math.min(Math.max(previewPage, 1), M);
  const previewText = pages[clampedPage - 1] || '';

  return (
    <PageLayout title="Write a piece" icon="fa-solid fa-pen-nib">
      <div className="write-two-col" style={{ alignItems: 'start' }}>

        {/* ── Left column: editor ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          <div className="piece-types" role="group" aria-label="Type of writing">
            {['Poem','Quote','Thought','Idea'].map(type =>
              <button key={type} aria-pressed={type===kind} onClick={()=>setKind(type)}>{type}</button>)}
          </div>
          <motion.input
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Title (optional)"
            style={{
              width: '100%',
              padding: '12px 18px',
              border: '1.5px solid var(--gray-200)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 18,
              fontFamily: 'Cormorant Garamond, serif',
              fontWeight: 600,
              outline: 'none',
              background: 'var(--white)',
              color: 'var(--text-primary)',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--purple-light)'}
            onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
          />

          {/* Tags */}
          <div style={{ position: 'relative' }}>
            <i className="fa-solid fa-tags" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 13 }}></i>
            <input
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="Tags: ghazal, love, pain (comma separated)"
              style={{
                width: '100%', paddingLeft: 40, paddingRight: 16, paddingTop: 10, paddingBottom: 10,
                border: '1.5px solid var(--gray-200)', borderRadius: 'var(--radius-sm)',
                fontSize: 13, outline: 'none', background: 'var(--white)', color: 'var(--text-primary)', transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--purple-light)'}
              onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
            />
          </div>

          {/* Main editor */}
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={{
              background: 'var(--white)',
              borderRadius: 'var(--radius)',
              border: '1.5px solid var(--gray-200)',
              minHeight: 420,
              position: 'relative',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-sm)',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = 'var(--purple-light)'; e.currentTarget.style.boxShadow = '0 0 0 3.5px rgba(124,58,237,0.1)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
          >
            {/* Placeholder */}
            {!content && (
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                color: 'var(--gray-300)',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 22,
                fontStyle: 'italic',
                pointerEvents: 'none',
                textAlign: 'center',
                letterSpacing: 1,
                userSelect: 'none',
              }}>
                <i className="fa-solid fa-feather-pointed" style={{ display: 'block', fontSize: 32, marginBottom: 10, color: 'var(--gray-200)' }}></i>
                Write Your Expression Here
              </div>
            )}
            <textarea
              value={content}
              onChange={handleContentChange}
              style={{
                width: '100%',
                minHeight: 420,
                border: 'none',
                outline: 'none',
                resize: 'none',
                padding: 'clamp(16px, 4vw, 28px) clamp(14px, 4vw, 32px)',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 20,
                lineHeight: 1.9,
                background: 'transparent',
                color: 'var(--text-primary)',
                caretColor: 'var(--purple)',
              }}
              spellCheck
              aria-label="Poetry editor"
            />
          </motion.div>

          {/* Stats bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
            <div style={{ display: 'flex', gap: 16 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <i className="fa-solid fa-font" style={{ fontSize: 10 }}></i> {wordCount} words
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <i className="fa-solid fa-text-width" style={{ fontSize: 10 }}></i> {charCount} characters
              </span>
              {M > 1 && (
                <span style={{ fontSize: 12, color: 'var(--purple)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <i className="fa-solid fa-book-open" style={{ fontSize: 10 }}></i> {M} pages
                </span>
              )}
            </div>
            {saved && (
              <motion.span
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ fontSize: 12, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <i className="fa-solid fa-check"></i> Draft saved
              </motion.span>
            )}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <motion.button
              className="btn btn-ghost btn-md"
              onClick={handleSave}
              disabled={!content}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <i className={`fa-${saved ? 'solid fa-check' : 'regular fa-floppy-disk'}`}></i>
              {saved ? 'Saved!' : 'Save Draft'}
            </motion.button>
            <motion.button
              className="btn btn-submit"
              onClick={handleSubmit}
              disabled={loading || !content}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            >
              {loading
                ? <><i className="fa-solid fa-spinner fa-spin"></i> {loadingLabel || 'Publishing...'}</>
                : <><i className="fa-solid fa-paper-plane"></i> Publish{M > 1 ? ` (${M} pages)` : ''}</>
              }
            </motion.button>
          </div>
        </div>

        {/* ── Right column: live preview ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
          {/* Preview card */}
          <div style={{
            width: 540,
            height: 540,
            maxWidth: '100%',
            background: 'var(--white)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-sm)',
            overflow: 'hidden',
            padding: '28px 32px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}>
            {title && (
              <div style={{
                fontFamily: 'Cinzel, serif',
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--deep-purple)',
                marginBottom: 14,
                flexShrink: 0,
              }}>
                {title}{M > 1 ? ` — Page ${clampedPage}` : ''}
              </div>
            )}
            <div style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: 15,
              lineHeight: 1.85,
              color: 'var(--text-primary)',
              whiteSpace: 'pre-wrap',
              flex: 1,
              overflow: 'hidden',
            }}>
              {previewText || (
                <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Your poem will appear here…</span>
              )}
            </div>
          </div>

          {/* Page navigation */}
          {M > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setPreviewPage(p => Math.max(1, p - 1))}
                disabled={clampedPage <= 1}
              >
                ← Prev
              </button>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', minWidth: 90, textAlign: 'center' }}>
                Page {clampedPage} of {M}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setPreviewPage(p => Math.min(M, p + 1))}
                disabled={clampedPage >= M}
              >
                Next →
              </button>
            </div>
          )}
        </div>

      </div>
    </PageLayout>
  );
}
