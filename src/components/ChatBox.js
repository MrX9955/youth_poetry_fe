import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getConversation, sendMessage } from '../utils/api';
import { EditText } from './TextActions';
import toast from 'react-hot-toast';

const COLORS = ['#5b21b6', '#7c3aed', '#6d28d9', '#4c1d95'];

function getInitials(u) {
  if (!u) return '?';
  if (u.penName) return u.penName.slice(0, 2).toUpperCase();
  return ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase();
}

function getDisplayName(u) {
  if (!u) return '';
  return u.penName || `${u.firstName} ${u.lastName}`;
}

export default function ChatBox({ user: other, onClose }) {
  const { user: me }   = useAuth();
  const [msgs, setMsgs]       = useState([]);
  const [text, setText]       = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [more, setMore] = useState(false);
  const [paging, setPaging] = useState(false);
  const hasHistory = useRef(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const pollRef   = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await getConversation(other._id);
      const latest = res.data.messages || [];
      if (!hasHistory.current) setMore(res.data.more);
      setMsgs(old=>{
        const merged = new Map(old.map(m=>[m._id,m]));
        for (const m of latest) {
          if ((merged.get(m._id)?.editedAt || '') <= (m.editedAt || '')) merged.set(m._id,m);
        }
        return [...merged.values()];
      });
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [other._id]);

  useEffect(() => {
    load();
    // Poll every 5 seconds for new messages
    pollRef.current = setInterval(load, 5000);
    return () => clearInterval(pollRef.current);
  }, [load]);

  async function older() {
    setPaging(true);
    try {
      const {data} = await getConversation(other._id, msgs[0]._id);
      hasHistory.current = true;
      setMore(data.more);
      setMsgs(old=>[...data.messages,...old]);
    } catch { toast.error('Could not load earlier messages.'); }
    finally { setPaging(false); }
  }

  const newestId = msgs[msgs.length-1]?._id;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [newestId]);

  // Focus input on open
  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    // Optimistic update
    const optimistic = {
      _id: `tmp-${Date.now()}`,
      sender: me._id,
      receiver: other._id,
      text: trimmed,
      createdAt: new Date().toISOString(),
      _optimistic: true,
    };
    setMsgs(prev => [...prev, optimistic]);
    setText('');
    try {
      const res = await sendMessage(other._id, trimmed);
      // Replace optimistic with real
      setMsgs(prev => [...prev.filter(m=>m._id!==optimistic._id && m._id!==res.data.message._id),res.data.message]);
    } catch {
      // Remove optimistic on failure
      setMsgs(prev => prev.filter(m => m._id !== optimistic._id));
      setText(trimmed); // restore text
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const myId = me?._id;

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div style={S.box} className={isMobile ? 'chatbox-mobile-fullscreen' : ''}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          {other.avatar
            ? <img src={other.avatar} alt="av" style={S.hdrAvatar} />
            : <div style={{ ...S.hdrAvatar, background: COLORS[0], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 13 }}>{getInitials(other)}</div>
          }
          <div>
            <div style={S.hdrName}>{getDisplayName(other)}</div>
            {other.penName && <div style={S.hdrPen}>✍️ {other.penName}</div>}
          </div>
        </div>
        <button style={{ ...S.closeBtn, ...(isMobile ? { width: 44, height: 44, borderRadius: 10 } : {}) }} onClick={onClose} title="Close">
          <i className="fa-solid fa-xmark" />
        </button>
      </div>

      {/* Messages */}
      <div style={S.messages}>
        {more && <button type="button" disabled={paging} onClick={older}>
          {paging ? 'Loading…' : 'Earlier messages'}
        </button>}
        {loading && (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 12 }}>
            Loading...
          </div>
        )}
        {!loading && msgs.length === 0 && (
          <div style={S.emptyState}>
            <i className="fa-regular fa-comment-dots" style={{ fontSize: 28, color: 'var(--purple)', marginBottom: 8 }} />
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Say hello to {getDisplayName(other)}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Start a conversation about poetry 🎵</p>
          </div>
        )}
        {msgs.map((m) => {
          const isMine = m.sender === myId || m.sender?._id === myId;
          return (
            <div key={m._id} style={{ ...S.msgRow, justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
              {!isMine && (
                other.avatar
                  ? <img src={other.avatar} alt="av" style={S.bubble_avatar} />
                  : <div style={{ ...S.bubble_avatar, background: COLORS[0], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 11 }}>{getInitials(other)}</div>
              )}
              <div style={isMine ? S.bubbleMine : S.bubbleOther}>
                <span style={S.bubbleText}>{m.text}</span>
                <span style={S.bubbleTime}>
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {m._optimistic && ' ·'}
                  {m.editedAt && ' · Edited'}
                </span>
                {isMine && !m._optimistic && <EditText message={m}
                  saved={updated=>setMsgs(old=>old.map(item=>item._id===updated._id ? updated : item))}/>}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={S.inputRow}>
        <input
          ref={inputRef}
          style={S.input}
          placeholder={`Message ${getDisplayName(other)}...`}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          maxLength={2000}
        />
        <button
          style={{ ...S.sendBtn, opacity: (!text.trim() || sending) ? 0.45 : 1 }}
          onClick={handleSend}
          disabled={!text.trim() || sending}
        >
          <i className="fa-solid fa-paper-plane" />
        </button>
      </div>
    </div>
  );
}

const S = {
  box: {
    position: 'fixed',
    bottom: 24, right: 24,
    width: 340,
    height: 480,
    background: 'var(--white)',
    borderRadius: 16,
    boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
    border: '1px solid var(--gray-200)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: 500,
    animation: 'chatIn 0.22s cubic-bezier(0.34,1.56,0.64,1)',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 14px',
    background: 'linear-gradient(135deg, var(--deep-purple), var(--purple))',
    flexShrink: 0,
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  hdrAvatar: { width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 },
  hdrName:   { fontFamily: 'var(--font-alike)', fontSize: 13, fontWeight: 400, color: '#fff' },
  hdrPen:    { fontFamily: 'var(--font-alike)', fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 1 },
  closeBtn: {
    width: 28, height: 28, borderRadius: '50%',
    background: 'rgba(255,255,255,0.15)', border: 'none',
    color: '#fff', fontSize: 13, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  messages: {
    flex: 1, overflowY: 'auto', padding: '12px 14px',
    display: 'flex', flexDirection: 'column', gap: 8,
    background: 'var(--gray-50)',
  },
  emptyState: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '40px 16px', textAlign: 'center',
  },

  msgRow: { display: 'flex', alignItems: 'flex-end', gap: 6 },
  bubble_avatar: { width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 },

  bubbleMine: {
    maxWidth: '72%', background: 'linear-gradient(135deg, var(--purple), var(--purple-mid))',
    color: '#fff', borderRadius: '16px 16px 4px 16px',
    padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 3,
  },
  bubbleOther: {
    maxWidth: '72%', background: 'var(--white)',
    color: 'var(--text-primary)', borderRadius: '16px 16px 16px 4px',
    padding: '8px 12px', border: '1px solid var(--gray-100)',
    display: 'flex', flexDirection: 'column', gap: 3,
  },
  bubbleText: { fontSize: 13, lineHeight: 1.5, wordBreak: 'break-word', whiteSpace: 'pre-wrap' },
  bubbleTime: { fontSize: 10, opacity: 0.6, alignSelf: 'flex-end' },

  inputRow: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 12px',
    borderTop: '1px solid var(--gray-100)',
    background: 'var(--white)',
    flexShrink: 0,
  },
  input: {
    flex: 1, border: '1.5px solid var(--gray-200)', borderRadius: 24,
    padding: '8px 14px', fontSize: 13, outline: 'none',
    background: 'var(--gray-50)', fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, var(--purple), var(--purple-mid))',
    border: 'none', color: '#fff', fontSize: 13, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(91,33,182,0.35)',
  },
};
