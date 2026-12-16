import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import Sidebar from '../components/Sidebar';
import { getAllVideos, toggleVideoLike } from '../utils/api';
import { useAuth } from '../context/AuthContext';

function SkeletonCard() {
  return (
    <div style={{ width: 270, aspectRatio: '9/16', maxHeight: 520, borderRadius: 24, overflow: 'hidden' }}>
      <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 24 }} />
    </div>
  );
}

export default function ShortsPage() {
  const { user } = useAuth();
  const [videos, setVideos]   = useState([]);
  const [idx, setIdx]         = useState(0);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked]     = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const videoRef = useRef(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getAllVideos({ limit: 50 });
        setVideos(data.videos);
      } catch { toast.error('Failed to load shorts'); }
      finally   { setLoading(false); }
    })();
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
    if (videos[idx]) setLiked(videos[idx].likes?.includes(user?._id));
    // user?._id is intentionally omitted — adding it causes unnecessary re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, videos]);

  const prev = () => { if (idx > 0) setIdx(i => i - 1); };
  const next = () => { if (idx < videos.length - 1) setIdx(i => i + 1); };

  const handleLike = async () => {
    if (!user) return toast.error('Please login to like');
    try {
      const { data } = await toggleVideoLike(videos[idx]._id);
      setLiked(data.liked);
      setVideos(v => v.map((vid, i) => i === idx ? { ...vid, likes: Array(data.likes).fill('') } : vid));
    } catch { toast.error('Failed to like'); }
  };

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd   = (e) => {
    if (!touchStartX.current) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    touchStartX.current = null;
  };

  const current = videos[idx];

  return (
    <div className="page-wrapper">
      <Header onMenuClick={() => setSidebarOpen(o => !o)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div style={{ flex: 1, background: 'linear-gradient(135deg, var(--dark-bg) 0%, var(--dark-surface) 100%)', minHeight: 'calc(100vh - 68px - 68px)' }}>
        {/* Header bar */}
        <div style={{ padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: 'linear-gradient(135deg, #5b21b6, #7c3aed)', color: '#fff', padding: '6px 18px', borderRadius: 8, fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 7, letterSpacing: 1 }}>
              <i className="fa-solid fa-play"></i> SHORTS
            </div>
            {!loading && <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>{videos.length} videos</span>}
          </div>
          {user && (
            <a href="/upload-video" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, padding: '7px 16px', color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7, textDecoration: 'none' }}>
              <i className="fa-solid fa-plus"></i> Upload
            </a>
          )}
        </div>

        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 48, padding: '40px 32px' }}>
            <SkeletonCard />
          </div>
        ) : videos.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 32px', color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
            <i className="fa-solid fa-film" style={{ fontSize: 56, marginBottom: 20, color: 'rgba(255,255,255,0.2)' }}></i>
            <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 22, color: '#fff', marginBottom: 10 }}>No Shorts Yet</h3>
            <p style={{ fontSize: 15, marginBottom: 24 }}>Be the first to share a poetry video!</p>
            {user && <a href="/upload-video" className="btn btn-gold">Upload First Short</a>}
          </div>
        ) : (
          <div
            className="shorts-container"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Prev */}
            <motion.button className="short-nav-btn" onClick={prev} disabled={idx === 0} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <i className="fa-solid fa-arrow-left"></i>
            </motion.button>

            {/* Video card */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={idx}
                  className="short-card"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.25 }}
                >
                  <video ref={videoRef} src={current?.videoUrl} loop playsInline controls
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {/* Overlay */}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.75))', padding: '40px 16px 16px' }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#fff', marginBottom: 4 }}>{current?.title || 'Untitled'}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <i className="fa-solid fa-feather-pointed" style={{ fontSize: 10, color: 'var(--gold)' }}></i>
                      @{current?.author?.penName || current?.author?.firstName}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Actions */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <motion.button
                  onClick={handleLike}
                  whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: liked ? '#f43f5e' : 'rgba(255,255,255,0.6)' }}
                >
                  <i className={`fa-${liked ? 'solid' : 'regular'} fa-heart`} style={{ fontSize: 24, color: liked ? '#f43f5e' : 'rgba(255,255,255,0.6)' }}></i>
                  <span style={{ fontSize: 12 }}>{current?.likes?.length || 0}</span>
                </motion.button>
                <div style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <i className="fa-regular fa-eye" style={{ fontSize: 22 }}></i>
                  <span style={{ fontSize: 12 }}>{current?.views || 0}</span>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, fontWeight: 600 }}>
                  {idx + 1} / {videos.length}
                </div>
              </div>

              {/* Progress dots */}
              <div style={{ display: 'flex', gap: 4 }}>
                {videos.slice(Math.max(0, idx - 2), idx + 3).map((_, i) => {
                  const realIdx = Math.max(0, idx - 2) + i;
                  return (
                    <motion.div key={realIdx}
                      onClick={() => setIdx(realIdx)}
                      style={{ width: realIdx === idx ? 20 : 6, height: 6, borderRadius: 3, background: realIdx === idx ? 'var(--gold)' : 'rgba(255,255,255,0.2)', cursor: 'pointer', transition: 'all 0.3s' }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Next */}
            <motion.button className="short-nav-btn" onClick={next} disabled={idx === videos.length - 1} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <i className="fa-solid fa-arrow-right"></i>
            </motion.button>
          </div>
        )}
      </div>
      <Footer />
      <Chatbot />
    </div>
  );
}
