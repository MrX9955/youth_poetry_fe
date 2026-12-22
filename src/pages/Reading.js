import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';

export default function Reading() {
  const [posts,setPosts] = useState([]);
  const [index,setIndex] = useState(0);
  const [state,setState] = useState('waiting');
  const panel = useRef(null);
  const pending = useRef(false);
  const gesture = useRef(null);
  const dragged = useRef(false);

  const loadNext = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setState('loading');
    try {
      const {data:{post}} = await API.post('/posts/reading/next');
      if (!post) {
        setPosts([]);
        setIndex(0);
      } else {
        const history = [...posts.filter(p=>p._id!==post._id).slice(-19),post];
        setPosts(history);
        setIndex(history.length-1);
      }
      setState(post ? 'ready' : 'empty');
    } catch {
      setState('error');
    } finally {
      pending.current = false;
    }
  },[posts]);

  // Don't advance a reader's position in a background tab or below the fold.
  useEffect(()=>{
    if (state !== 'waiting') return;
    let visible = false;
    function start() {
      if (visible && !document.hidden) loadNext();
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      start();
    });
    observer.observe(panel.current);
    document.addEventListener('visibilitychange',start);
    return ()=>{
      observer.disconnect();
      document.removeEventListener('visibilitychange',start);
    };
  },[state,loadNext]);

  const post = posts[index];
  const loading = state === 'loading' || state === 'waiting';
  function move(step) {
    if (loading || !post || index + step < 0) return;
    panel.current.style.setProperty('--entry',step > 0 ? '24px' : '-24px');
    if (index + step < posts.length) setIndex(index + step);
    else loadNext();
  }

  function startSwipe(e) {
    dragged.current = false;
    if (!e.isPrimary || e.button !== 0 || loading || !post) return;
    gesture.current = {id:e.pointerId, x:e.clientX, y:e.clientY};
    e.target.setPointerCapture(e.pointerId);
  }

  function trackSwipe(e) {
    const start = gesture.current;
    if (start?.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      dragged.current = true;
      panel.current.style.setProperty('--drag',Math.max(-40,Math.min(40,dx/3))+'px');
    }
    if (e.type === 'pointerup') {
      resetSwipe();
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)*1.4) move(dx < 0 ? 1 : -1);
    }
  }

  function resetSwipe() {
    gesture.current = null;
    panel.current.style.removeProperty('--drag');
  }

  return <section ref={panel} className="reading" id="reading" tabIndex={0}
    aria-label="Latest writing. Swipe or use left and right arrow keys to browse posts."
    onPointerDown={startSwipe} onPointerMove={trackSwipe} onPointerUp={trackSwipe}
    onPointerCancel={resetSwipe} onLostPointerCapture={resetSwipe}
    onDragStart={e=>e.preventDefault()}
    onClickCapture={e=>{
      if (dragged.current && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    }}
    onKeyDown={e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <div className="reading-top">
      <h1>Latest writing</h1>
    </div>
    <div aria-live="polite" aria-busy={loading}>
      {post && <Piece key={post._id} post={post} />}
      {!post && loading && <p className="reading-status">Loading writing…</p>}
      {state==='empty' && <p className="reading-status">Share the first piece with your community.</p>}
      {state==='error' && <button className="read-toggle" onClick={loadNext}>Retry loading writing</button>}
    </div>
  </section>;
}
function Piece({post}) {
  const [expanded,setExpanded] = useState(false);
  const text = post.content || '';
  const excerpt = text.slice(0,320).split('\n').slice(0,6).join('\n');
  return <article>
    <h2>{post.title || post.tags?.[0] || 'Untitled'}</h2>
    {post.type === 'image' && <a href={post.fileUrl} target="_blank" rel="noreferrer">
      <img className="reading-image" src={post.fileUrl} alt={post.title || 'Image post'} />
    </a>}
    {post.type === 'pdf' && <a className="read-toggle" href={post.fileUrl} target="_blank" rel="noreferrer">Read PDF ↗</a>}
    {text && <div className="verse">{expanded ? text : excerpt + (excerpt.length < text.length ? '…' : '')}</div>}
    {excerpt.length < text.length && <button className="read-toggle" aria-expanded={expanded}
      onClick={()=>setExpanded(!expanded)}>{expanded ? 'Show less' : 'Continue reading'}</button>}
    <div className="reading-byline">
      {post.author && <Link to={'/user/'+post.author._id}>— {post.author.penName || post.author.firstName}</Link>}
      <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}</time>
    </div>
  </article>;
}
