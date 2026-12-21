import React, { useEffect, useRef, useState } from 'react';
import { voices } from './voices';
import './VoiceCards.css';

function chooseFour(previous = []) {
  const pool = voices.filter(voice => !previous.includes(voice));
  return Array.from({ length: 4 }, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  );
}

export default function VoiceCards() {
  const grid = useRef(null);
  const [cards, setCards] = useState(() => chooseFour());

  useEffect(() => {
    let visible = false;
    let timer;
    let lastScroll = -Infinity;
    let lastY = window.scrollY;

    function rotate() {
      setCards(chooseFour);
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
    observer.observe(grid.current);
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
    <div ref={grid} className="voice-grid">
      {cards.map(([name, lang, verse]) => (
        <figure key={name}>
          <blockquote lang={lang}>{verse}</blockquote>
          <figcaption>— {name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
