import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import { EditText } from '../components/TextActions';
import { getMyPosts, getMyVideos, deletePost, deleteVideo } from '../utils/api';

const TABS = [
  { key: 'pdf',   label: 'PDF Files',    icon: 'fa-regular fa-file-pdf',    color: '#dc2626' },
  { key: 'image', label: 'Images',       icon: 'fa-regular fa-image',       color: '#0369a1' },
  { key: 'text',  label: 'Poems',        icon: 'fa-solid fa-pen-nib',       color: '#7c3aed' },
  { key: 'video', label: 'Short Videos', icon: 'fa-solid fa-film',          color: '#059669' },
];

function SkeletonList() {
  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[1,2,3,4].map(i => (
        <div key={i} className="skeleton" style={{ height: 44, borderRadius: 8 }} />
      ))}
    </div>
  );
}

export default function MyFilesPage() {
  const [tab, setTab]           = useState('pdf');
  const [posts, setPosts]       = useState([]);
  const [videos, setVideos]     = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true); setSelected(null);
    try {
      if (tab !== 'video') {
        const { data } = await getMyPosts({ type: tab, group: tab === 'text' ? 'poem' : undefined });
        setPosts(data.posts);
      } else {
        const { data } = await getMyVideos();
        setVideos(data.videos);
      }
    } catch { toast.error('Failed to load files'); }
    finally   { setLoading(false); }
  }, [tab]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async ({ _id: id, pageIds, title }) => {
    if (pageIds && !window.confirm(`Delete the entire poem “${title || 'Untitled'}” including all ${pageIds.length} original pages? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      if (tab === 'video') {
        await deleteVideo(id);
        setVideos(v => v.filter(x => x._id !== id));
      } else {
        await deletePost(id, pageIds);
        setPosts(p => p.filter(x => x._id !== id));
      }
      if (selected?._id === id) setSelected(null);
      toast.success('Deleted successfully');
    } catch { toast.error('Delete failed'); }
    finally   { setDeleting(null); }
  };

  const items = tab === 'video' ? videos : posts;
  const currentTab = TABS.find(t => t.key === tab);

  const renderPreview = () => {
    if (!selected) return (
      <div className="empty-state" style={{ minHeight: 300 }}>
        <div className="empty-state-icon"><i className="fa-regular fa-eye"></i></div>
        <div className="empty-state-title">Select a file</div>
        <div className="empty-state-desc">Click any file from the list to preview it here.</div>
      </div>
    );

    if (selected.type === 'text') return (
      <div style={{ padding: 28, height: '100%', overflowY: 'auto' }}>
        <EditText post={selected} saved={updated=>{
          setSelected(updated);
          setPosts(old=>old.map(p=>p._id===updated._id ? updated : p));
        }}/>
        {selected.title && <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 20, color: 'var(--deep-purple)', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--gray-100)' }}>{selected.title}</h3>}
        {selected.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            {selected.tags.map(t => <span key={t} className="badge badge-purple">{t}</span>)}
          </div>
        )}
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 19, lineHeight: 1.9, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{selected.content}</p>
      </div>
    );

    if (selected.type === 'pdf') return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <iframe src={`https://docs.google.com/viewer?url=${encodeURIComponent(selected.fileUrl)}&embedded=true`} title="PDF" style={{ flex: 1, border: 'none', minHeight: 400 }} />
        <div style={{ padding: '10px 16px', display: 'flex', gap: 8, borderTop: '1px solid var(--gray-100)' }}>
          <a href={selected.fileUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
            <i className="fa-solid fa-arrow-up-right-from-square"></i> Open PDF
          </a>
          <a href={selected.fileUrl} download={selected.fileName} className="btn btn-ghost btn-sm">
            <i className="fa-solid fa-download"></i> Download
          </a>
        </div>
      </div>
    );

    if (selected.type === 'image') return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 20 }}>
        <img src={selected.fileUrl} alt={selected.title} style={{ maxWidth: '100%', maxHeight: 500, borderRadius: 'var(--radius)', objectFit: 'contain' }} />
      </div>
    );

    if (tab === 'video') return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#000', borderRadius: 'var(--radius)' }}>
        <video src={selected.videoUrl} controls style={{ width: '100%', flex: 1, maxHeight: 460 }} />
        <div style={{ padding: '12px 16px', background: 'var(--white)' }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontWeight: 600, fontSize: 15, color: 'var(--deep-purple)', marginBottom: 4 }}>{selected.title}</div>
          {selected.description && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{selected.description}</div>}
        </div>
      </div>
    );
  };

  return (
    <PageLayout title="My Files" icon="fa-regular fa-folder-open">
      {/* Tabs */}
      <div className="tab-bar">
        {TABS.map(t => (
          <button key={t.key} className={`tab-btn${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>
            <i className={t.icon} style={{ color: tab === t.key ? t.color : undefined }}></i>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 16, minHeight: 400 }} className="myfiles-grid">
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)' }}>
            <SkeletonList />
          </div>
          <div className="skeleton" style={{ borderRadius: 'var(--radius)', minHeight: 400 }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 16, minHeight: 460 }} className="myfiles-grid">
          {/* File list */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                {items.length} {tab === 'text' && items.length === 1 ? 'Poem' : currentTab?.label}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={fetchData} style={{ padding: '4px 8px', fontSize: 11 }}>
                <i className="fa-solid fa-rotate"></i>
              </button>
            </div>
            {items.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 20px' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>
                  <i className={currentTab?.icon} style={{ color: currentTab?.color }}></i>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>No {currentTab?.label} yet</div>
              </div>
            ) : (
              <ul>
                {items.map((item, idx) => (
                  <motion.li
                    key={item._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => setSelected(item)}
                    style={{
                      padding: '11px 16px',
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--gray-50)',
                      background: selected?._id === item._id ? 'var(--purple-faint)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      transition: 'background 0.15s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden', flex: 1 }}>
                      <i className={currentTab?.icon} style={{ color: selected?._id === item._id ? 'var(--purple)' : currentTab?.color, fontSize: 13, flexShrink: 0 }}></i>
                      <span style={{ fontSize: 13, fontWeight: selected?._id === item._id ? 600 : 400, color: selected?._id === item._id ? 'var(--purple)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title || item.fileName || `${currentTab?.label} ${idx + 1}`}
                      </span>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleDelete(item); }}
                      disabled={deleting === item._id}
                      style={{ background: 'none', border: 'none', color: 'var(--gray-300)', cursor: 'pointer', padding: '2px 4px', borderRadius: 4, fontSize: 12, flexShrink: 0, transition: 'color 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--gray-300)'}
                      title="Delete"
                    >
                      {deleting === item._id
                        ? <i className="fa-solid fa-spinner fa-spin"></i>
                        : <i className="fa-solid fa-trash-can"></i>
                      }
                    </button>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>

          {/* Preview pane */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)', minHeight: 460 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={selected?._id || 'empty'}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ height: '100%' }}
              >
                {renderPreview()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
