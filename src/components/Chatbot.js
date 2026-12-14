import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendChatMessage } from '../utils/api';

const QUICK_REPLIES = [
  'How do I upload a poem?',
  'What file types are supported?',
  'How do I share a short video?',
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hello! I'm your Youth Poetry assistant. How can I help you today? 🪶" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, open]);

  const send = async (msg) => {
    const text = (msg || input).trim();
    if (!text || loading) return;
    setMessages(prev => [...prev, { from: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await sendChatMessage(text);
      setMessages(prev => [...prev, { from: 'bot', text: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { from: 'bot', text: "Sorry, I'm having trouble connecting right now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="chatbot-window"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-header-info">
                <div className="chatbot-header-avatar">
                  <i className="fa-solid fa-robot"></i>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    YP Assistant
                    <span className="chatbot-header-dot"></span>
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.7 }}>Always here to help</div>
                </div>
              </div>
              <button className="chatbot-close" onClick={() => setOpen(false)} aria-label="Close chat">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Messages */}
            <div className="chatbot-messages">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`chat-msg ${m.from}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {m.text}
                </motion.div>
              ))}
              {loading && (
                <div className="chat-msg bot" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0,1,2].map(i => (
                    <motion.div key={i}
                      style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--purple)' }}
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick replies */}
            {messages.length <= 2 && (
              <div style={{ padding: '8px 12px', display: 'flex', gap: 6, flexWrap: 'wrap', borderTop: '1px solid var(--gray-100)', background: 'var(--gray-50)' }}>
                {QUICK_REPLIES.map(q => (
                  <button key={q}
                    onClick={() => send(q)}
                    style={{ background: 'var(--purple-pale)', color: 'var(--purple)', border: 'none', borderRadius: 20, padding: '4px 11px', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.target.style.background = 'var(--purple)' || (e.target.style.color = '#fff')}
                    onMouseLeave={e => { e.target.style.background = 'var(--purple-pale)'; e.target.style.color = 'var(--purple)'; }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="chatbot-input-area">
              <input
                ref={inputRef}
                className="chatbot-input-field"
                placeholder="Ask me anything..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
                aria-label="Chat input"
              />
              <motion.button
                className="chatbot-send"
                onClick={() => send()}
                disabled={loading || !input.trim()}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                aria-label="Send message"
              >
                <i className="fa-solid fa-paper-plane"></i>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        className="chatbot-fab"
        onClick={() => setOpen(!open)}
        title="YP Assistant"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Open chat assistant"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.i key="close" className="fa-solid fa-xmark"
              initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          ) : (
            <motion.i key="open" className="fa-solid fa-comment-dots"
              initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}
