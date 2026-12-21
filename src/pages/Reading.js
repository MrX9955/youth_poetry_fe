import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllPosts } from '../utils/api';

export default function Reading() {
  const [posts,setPosts] = useState([]);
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
  return <section className="reading" id="reading" tabIndex={-1}>
    <h2>Latest writing</h2>
    {posts.map(p=><article key={p._id}>
      {p.author && <Link to={'/user/'+p.author._id}>{p.author.penName || p.author.firstName}</Link>}
      <time>{new Date(p.createdAt).toLocaleDateString()}</time>
      <h3>{p.title || p.tags?.[0] || 'Untitled'}</h3>
      <div className="verse">{p.content?.slice(0,320)}</div>
      {p.content?.length>320 && <details><summary>Continue reading</summary><div className="verse">{p.content.slice(320)}</div></details>}
    </article>)}
    {state==='loading' && <p>Loading writing…</p>}
    {state==='end' && !posts.length && <p>Share the first piece with your community.</p>}
    {state==='more' && <button onClick={()=>setPage(page+1)}>Load more writing</button>}
    {state==='error' && <button onClick={()=>setRetry(retry+1)}>Retry loading writing</button>}
  </section>;
}
