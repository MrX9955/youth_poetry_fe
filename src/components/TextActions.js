import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, MessageCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API, { updatePost } from '../utils/api';
import './TextActions.css';

function Dialog({ title, close, busy, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return createPortal(
    <dialog className="text-dialog" ref={ref} aria-label={title}
      onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}
      onCancel={e=>{e.preventDefault(); if (!busy) close();}}>
      <header><h2>{title}</h2>
        <button aria-label="Close" disabled={busy} onClick={close}><X size={20}/></button>
      </header>
      {children}
    </dialog>, document.body);
}

function TextForm({ initial = '', title, action, cancel, save, busy, setBusy }) {
  const [text,setText] = useState(initial);
  const [name,setName] = useState(title);
  const [error,setError] = useState('');
  const post = title !== undefined;
  async function submit(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await save(text.trim(), name?.trim());
      if (!cancel) setText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save. Please try again.');
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit}>
    {post && <label>Title<input value={name} onChange={e=>setName(e.target.value)} maxLength={200} disabled={busy}/></label>}
    <textarea aria-label={post ? 'Post text' : 'Text'} value={text} onChange={e=>setText(e.target.value)}
      required disabled={busy} rows={post ? 12 : cancel ? 4 : 2} maxLength={post ? undefined : 2000}
      placeholder={cancel ? 'Write your text' : 'Write a comment…'} />
    {error && <div role="alert">{error}</div>}
    <footer>
      {cancel && <button type="button" disabled={busy} onClick={cancel}>Cancel</button>}
      <button className="btn btn-primary" disabled={busy || !text.trim()}>{busy ? 'Saving…' : action}</button>
    </footer>
  </form>;
}

export function EditText({ post, message, saved }) {
  const {user} = useAuth();
  const [open,setOpen] = useState(false);
  const [busy,setBusy] = useState(false);
  const author = post ? post.author : message.sender;
  if (!user || (author?._id || author) !== user._id || (post && post.type !== 'text')) return null;
  const close = () => setOpen(false);
  async function save(text,title) {
    if (post) {
      const {data} = await updatePost(post._id,{title,content:text});
      saved({...post,title:data.post.title,content:data.post.content});
    } else {
      const {data} = await API.put('/messages/'+message._id,{text});
      saved(data.message);
    }
    close();
  }
  const label = post ? 'Edit post' : 'Edit message';
  return <>
    <button className="text-action" type="button" aria-label={label} onClick={()=>setOpen(true)}>
      <Pencil size={14} aria-hidden="true"/> Edit
    </button>
    {open && <Dialog title={label} close={close} busy={busy}>
      <TextForm initial={post ? post.content : message.text} title={post ? post.title || '' : undefined}
        action="Save changes" cancel={close} save={save} busy={busy} setBusy={setBusy}/>
    </Dialog>}
  </>;
}

export function Comments({id, video = false}) {
  const [open,setOpen] = useState(false);
  return <>
    <button type="button" className="text-action" aria-label="Comments" title="Comments" onClick={()=>setOpen(true)}>
      <MessageCircle size={18} aria-hidden="true"/>
    </button>
    {open && <Thread id={id} video={video} close={()=>setOpen(false)}/>}
  </>;
}

function Thread({id, video, close}) {
  const {user} = useAuth();
  const [items,setItems] = useState([]);
  const [more,setMore] = useState(false);
  const [before,setBefore] = useState('');
  const [editing,setEditing] = useState(null);
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState('loading');
  const list = useRef(null);
  const url = '/posts/'+id+'/comments';
  const suffix = video ? '?video=1' : '';
  useEffect(()=>{
    let active = true;
    setStatus('loading');
    API.get(url+suffix,{params:{before:before || undefined}}).then(({data})=>{
      if (!active) return;
      setItems(old=>before ? [...old,...data.comments] : data.comments);
      setMore(data.more);
      setStatus('ready');
    }).catch(()=>{if(active)setStatus('error');});
    return ()=>{active=false;};
  },[url,suffix,before]);
  async function save(text) {
    if (editing) {
      const {data} = await API.put(url+'/'+editing._id+suffix,{text});
      setItems(old=>old.map(c=>c._id===editing._id ? data.comment : c));
      setEditing(null);
    } else {
      const {data} = await API.post(url+suffix,{text});
      setItems(old=>[data.comment,...old]);
      list.current.scrollTop = 0;
    }
  }
  return <Dialog title="Comments" busy={busy} close={close}>
    <div className="text-thread" ref={list}>
      {items.map(c=><article key={c._id}>
        <strong>{c.author?.penName || c.author?.firstName || 'Poet'}</strong>
        {c.editedAt && <small> · Edited</small>}
        {c.author?._id===user?._id && !editing && <button className="text-action" disabled={busy}
          aria-label="Edit comment" onClick={()=>setEditing(c)}><Pencil size={13}/> Edit</button>}
        <p>{c.text}</p>
      </article>)}
      {status==='error' && <p role="alert">Could not load comments. Reopen to retry.</p>}
      {status==='loading' && <p>Loading comments…</p>}
      {status==='ready' && !items.length && <p>Be the first to comment.</p>}
      {status==='ready' && more && <button onClick={()=>setBefore(items[items.length-1]._id)}>Older comments</button>}
    </div>
    {editing && <strong>Edit comment</strong>}
    <TextForm key={editing?._id || 'new'} initial={editing?.text} action={editing ? 'Save changes' : 'Post comment'}
      cancel={editing ? ()=>setEditing(null) : undefined} save={save} busy={busy || status==='loading'} setBusy={setBusy}/>
  </Dialog>;
}
