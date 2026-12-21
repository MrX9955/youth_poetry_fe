import React from 'react';
import { useAuth } from '../context/AuthContext';

function saved() {
  return JSON.parse(sessionStorage.getItem('yp_accounts') || '[]');
}

export function afterLogin() {
  const id = sessionStorage.getItem('yp_event');
  sessionStorage.removeItem('yp_event');
  return id && /^[0-9a-f]{24}$/i.test(id) ? '/events?event=' + id : '/home';
}

export default function Accounts({ adding = false }) {
  const {user, token} = useAuth();
  const others = saved().filter(a=>a.id!==user?._id);
  const count = others.length + (user ? 1 : 0);
  function select(next) {
    const keep = others.filter(a=>a.id!==next?.id);
    if (user && token) keep.push({id:user._id,label:user.email,token});
    sessionStorage.setItem('yp_accounts',JSON.stringify(keep));
    localStorage.removeItem('yp_user');
    if (next) localStorage.setItem('yp_token',next.token);
    else localStorage.removeItem('yp_token');
    window.location.assign(next?'/home':'/?add=1');
  }
  if (adding && !others.length) return null;
  return <section className="accounts" id="accounts" tabIndex={-1}>
    <div className="event-row">
      <h2>Switch Account</h2>
      <p>{count} {count === 1 ? 'account' : 'accounts'}</p>
    </div>
    {user && <p>{user.email} · Active</p>}
    {others.map(a=><button key={a.id} onClick={()=>select(a)}>Switch to {a.label}</button>)}
    {!adding && <>
      <button className="ink-btn" onClick={()=>select(null)}>Add account</button>
    </>}
  </section>;
}
