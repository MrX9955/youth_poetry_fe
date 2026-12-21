import React, { useEffect, useRef, useState } from 'react';
import { voices } from './voices';
import './VoiceCards.css';

function chooseVoice(previous) {
  const pool = voices.filter(voice => voice !== previous);
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function VoiceCards() {
  const card = useRef(null);
  const [[name, lang, verse], setVoice] = useState(chooseVoice);

  useEffect(() => {
    let visible = false;
    let timer;
    let lastScroll = -Infinity;
    let lastY = window.scrollY;

    function rotate() {
      setVoice(chooseVoice);
      restart();
    }

    function restart() {
      clearTimeout(timer);
      if (visible && !document.hidden) timer = setTimeout(rotate, 15000);
    }

    function onScroll() {
      if (window.scrollY === lastY) return;
      lastY = window.scrollY;
      if (!visible || document.hidden) return;
      // Group wheel events and touch momentum into one reading interruption.
      const now = performance.now();
      if (now - lastScroll > 200) rotate();
      else restart();
      lastScroll = now;
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    observer.observe(card.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', restart);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', restart);
    };
  }, []);

  return (
    <figure ref={card} className="voice-card">
      <blockquote lang={lang}>{verse}</blockquote>
      <figcaption>— {name}</figcaption>
    </figure>
  );
}
