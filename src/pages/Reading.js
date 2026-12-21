import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllPosts } from '../utils/api';

export default function Reading() {
  const [posts,setPosts] = useState([]);
  const [index,setIndex] = useState(0);
  const [page,setPage] = useState(1);
  const [state,setState] = useState('loading');
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    let active = true;
    setState('loading');
    getAllPosts({type:'text',limit:5,page}).then(({data})=>{
      if (!active) return;
      setPosts(old=>[...new Map([...old,...data.posts].map(p=>[p._id,p])).values()]);
      setState(page*5<data.total?'more':'end');
    }).catch(()=>{if(active)setState('error');});
    return ()=>{active=false;};
  },[page,retry]);
  const post = posts[index];
  function move(step) {
    const next = index + step;
    if (next === posts.length && state === 'more') setPage(p=>p+1);
    setIndex(next);
  }
  return <section className="reading" id="reading" tabIndex={-1}>
    <div className="reading-top">
      <h1>Latest writing</h1>
      {(posts.length > 1 || state === 'more') && <div className="reading-pager">
        <button aria-label="Newer writing" disabled={!index} onClick={()=>move(-1)}>←</button>
        <button aria-label="Older writing" disabled={index >= posts.length-1 && state !== 'more'} onClick={()=>move(1)}>→</button>
      </div>}
    </div>
    <div aria-live="polite">
      {post && <Piece key={post._id} post={post} />}
      {!post && state==='loading' && <p className="reading-status">Loading writing…</p>}
      {!post && state==='end' && <p className="reading-status">{posts.length ? 'You’ve reached the end.' : 'Share the first piece with your community.'}</p>}
      {state==='error' && <button className="read-toggle" onClick={()=>setRetry(n=>n+1)}>Retry loading writing</button>}
    </div>
  </section>;
}

function Piece({post}) {
  const [expanded,setExpanded] = useState(false);
  const text = post.content || '';
  const excerpt = text.slice(0,320).split('\n').slice(0,6).join('\n');
  return <article>
    <h2>{post.title || post.tags?.[0] || 'Untitled'}</h2>
    <div className="verse">{expanded ? text : excerpt + (excerpt.length < text.length ? '…' : '')}</div>
    {excerpt.length < text.length && <button className="read-toggle" aria-expanded={expanded}
      onClick={()=>setExpanded(!expanded)}>{expanded ? 'Show less' : 'Continue reading'}</button>}
    <div className="reading-byline">
      {post.author && <Link to={'/user/'+post.author._id}>— {post.author.penName || post.author.firstName}</Link>}
      <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}</time>
    </div>
  </article>;
}
