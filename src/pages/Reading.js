import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import API from '../utils/api';
import { Comments, EditText } from '../components/TextActions';

function warmImages(posts) {
  for (const post of posts) {
    if (post.type === 'image' && post.fileUrl) {
      const image = new Image();
      image.src = post.fileUrl;
      image.decode?.().catch(()=>{});
    }
  }
}

export default function Reading() {
  const [posts,setPosts] = useState([]);
  const [index,setIndex] = useState(0);
  const [state,setState] = useState('waiting');
  const [reverseError,setReverseError] = useState(false);
  const previousBatch = useRef(null);
  const forwardPages = useRef([]);
  const panel = useRef(null);
  const pending = useRef(false);
  const upcoming = useRef([]);
  const confirmations = useRef([]);
  const generation = useRef(0);
  const gesture = useRef(null);
  const dragged = useRef(false);

  const loadNext = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    try {
      // Keep only IDs outside the 20-post window and restore in reading order.
      while (forwardPages.current.length) {
        setState('loading');
        const ids = forwardPages.current[forwardPages.current.length - 1];
        const {data} = await API.get('/posts/reading/history',{params:{ids:ids.join(',')}});
        forwardPages.current.pop();
        if (!data.posts.length) continue;
        const restored = [...posts, ...data.posts].slice(-20);
        setPosts(restored);
        setIndex(restored.length - data.posts.length);
        setState('ready');
        return;
      }
      const queue = confirmations.current;
      // Resume on the first refill instead of waiting for every queued write.
      while (!upcoming.current.length && queue.length) {
        setState('loading');
        await queue[0];
      }
      const cached = upcoming.current.shift();
      const turn = ++generation.current;
      let post = cached;
      if (cached) {
        // Render immediately. Serialize writes so rapid swipes stay in order.
        const token = localStorage.getItem('yp_token');
        const previous = queue[queue.length - 1] || Promise.resolve();
        const confirmation = previous.then(async ()=>{
          if (localStorage.getItem('yp_token') !== token) return;
          const {data} = await API.post('/posts/reading/next',{
            expected: cached._id, preview: true,
          },{timeout:6000});
          // A fast reader may have already swiped past part of this window.
          const consumed = generation.current - turn;
          const remaining = (data.upcoming || []).slice(consumed);
          const known = new Set(upcoming.current.map(p=>p._id));
          upcoming.current = remaining;
          warmImages(remaining.filter(p=>!known.has(p._id)));
        }).catch(()=>{ upcoming.current = []; }).finally(()=>{ queue.shift(); });
        queue.push(confirmation);
      } else {
        setState('loading');
        const {data} = await API.post('/posts/reading/next',{preview:true});
        post = data.post;
        upcoming.current = data.upcoming || [];
        warmImages(upcoming.current);
      }
      if (!post) {
        setPosts([]);
        setIndex(0);
      } else {
        const history = [...posts.slice(-19),post];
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
  const firstId = posts[0]?._id;
  useEffect(()=>{
    if (!firstId || index > 1 || previousBatch.current?.id === firstId) return;
    const request = API.get('/posts/reading/previous/'+firstId, {timeout:6000})
      .then(({data})=>data.posts).catch(()=>null);
    previousBatch.current = {id:firstId, request};
  },[firstId,index]);

  async function loadPrevious() {
    if (pending.current) return;
    pending.current = true;
    setState('loading');
    setReverseError(false);
    try {
      const batch = previousBatch.current;
      const older = batch?.id === firstId ? await batch.request :
        (await API.get('/posts/reading/previous/'+firstId)).data.posts;
      previousBatch.current = null;
      if (!older) throw new Error('Previous posts unavailable');
      if (older.length) {
        const history = [...older.slice().reverse(), ...posts];
        if (history.length > 20) forwardPages.current.push(history.slice(20).map(p=>p._id));
        setPosts(history.slice(0,20));
        setIndex(older.length - 1);
      }
      setState('ready');
    } catch {
      setReverseError(true);
      setState('error');
    } finally {
      pending.current = false;
    }
  }

  function move(step) {
    if (loading || !post) return;
    setReverseError(false);
    if (state === 'error') setState('ready');
    panel.current.style.setProperty('--entry',step > 0 ? '16px' : '-16px');
    if (index + step < 0) loadPrevious();
    else if (index + step < posts.length) setIndex(index + step);
    else loadNext();
  }

  function startSwipe(e) {
    dragged.current = false;
    if (e.target.closest('button')) return;
    if (!e.isPrimary || e.button !== 0 || loading || !post) return;
    gesture.current = {id:e.pointerId, x:e.clientX, y:e.clientY, time:e.timeStamp};
    e.target.setPointerCapture(e.pointerId);
  }

  function trackSwipe(e) {
    const start = gesture.current;
    if (start?.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      dragged.current = true;
      panel.current.style.setProperty('--drag',Math.max(-64,Math.min(64,dx*.7))+'px');
    }
    if (e.type === 'pointerup') {
      resetSwipe();
      const threshold = e.timeStamp - start.time < 180 ? 24 : 40;
      if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy)*1.4) move(dx < 0 ? 1 : -1);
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
      {post && <div style={{display:'flex',gap:8}}>
        <EditText key={post._id} post={post} saved={updated=>{
          const replace = p=>p._id===updated._id ? updated : p;
          setPosts(old=>old.map(replace));
          upcoming.current = upcoming.current.map(replace);
          previousBatch.current = null;
        }}/>
        <Comments id={post._id}/>
      </div>}
    </div>
    {post && <>
      <button type="button" className="reading-arrow previous" aria-label="Previous post"
        disabled={loading} onClick={()=>move(-1)}>
        <ChevronLeft aria-hidden="true" size={22} strokeWidth={3.5} />
      </button>
      <button type="button" className="reading-arrow next" aria-label="Next post"
        disabled={loading} onClick={()=>move(1)}>
        <ChevronRight aria-hidden="true" size={22} strokeWidth={3.5} />
      </button>
    </>}
    <div aria-live="polite" aria-busy={loading}>
      {post && <Piece key={post._id} post={post} />}
      {!post && loading && <p className="reading-status">Loading writing…</p>}
      {state==='empty' && <p className="reading-status">Share the first piece with your community.</p>}
      {state==='error' && <button className="read-toggle" onClick={reverseError ? loadPrevious : loadNext}>Retry loading writing</button>}
    </div>
  </section>;
}
function Piece({post}) {
  const text = post.content || '';
  return <article>
    <div className="reading-content" tabIndex={0}>
    <h2>{post.title || post.tags?.[0] || 'Untitled'}</h2>
    {post.type === 'image' && <a className="reading-media" href={post.fileUrl} target="_blank" rel="noreferrer">
      <img className="reading-image" src={post.fileUrl} alt={post.title || 'Image post'} />
    </a>}
    {post.type === 'pdf' && <a className="read-toggle" href={post.fileUrl} target="_blank" rel="noreferrer">Read PDF ↗</a>}
    {text && <div className="verse">{text}</div>}
    </div>
    <div className="reading-byline">
      {post.author && <Link to={'/user/'+post.author._id}>— {post.author.penName || post.author.firstName}</Link>}
      <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}</time>
    </div>
  </article>;
}
