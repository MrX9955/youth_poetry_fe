import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { getUsers, getFollowing } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import PageLayout from '../components/PageLayout';
import Attendance from './Attendance';
import './Events.css';

const when = date => new Date(date).toLocaleString(undefined, {
  dateStyle: 'medium', timeStyle: 'short'
});
const poet = u => u?.penName || [u?.firstName, u?.lastName].filter(Boolean).join(' ') || 'Youth Poetry';
const message = e => e.response?.data?.message || 'Could not complete this action. Please try again.';
const eventURL = id => '/events?event=' + id;
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

function useEvents(path, enabled = true) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey(n => n + 1), []);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const load = async () => {
      if (document.hidden) return;
      try {
        const { data } = await API.get(path);
        if (active) { setItems(data.events); setStatus('ready'); }
      } catch { if (active) setStatus('error'); }
    };
    load();
    const timer = setInterval(load, 15000);
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', load);
    };
  }, [path, enabled, refreshKey]);
  // Update at the exact boundary, independently of polling or a network outage.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const now = Date.now();
    const next = items.reduce((time, e) => {
      const start = Date.parse(e.start);
      const boundary = start > now ? start : Date.parse(e.end);
      return boundary > now ? Math.min(time, boundary) : time;
    }, Infinity);
    const update = () => setTick(n => n + 1);
    const timer = Number.isFinite(next) && setTimeout(update, Math.min(next - now, 2147483647));
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [items, tick]);
  const now = Date.now();
  return { items: items.filter(e => Date.parse(e.end || e.start) > now), status, refresh };
}

export function EventBanner() {
  const { items } = useEvents('/events');
  const latest = items.reduce((a,b) => !a || b.createdAt > a.createdAt ? b : a, null);
  if (!latest) return null;
  const live = Date.parse(latest.start) <= Date.now();
  return <div className="event-strip" aria-live="polite">
    <Link to={live ? eventURL(latest._id) : '/events/register?event=' + latest._id}>
      <strong>{live ? 'Live now' : 'New event'}</strong>
      <span>{latest.name} · {live ? 'Ends ' + when(latest.end) : when(latest.start)}</span>
      <b>{live ? 'View event' : 'Register'} →</b>
    </Link>
  </div>;
}

export function EventNotifications() {
  const { items, status, refresh } = useEvents('/events/dashboard');
  return <section className="notice-board" id="notifications" tabIndex={-1} aria-label="Event notifications">
    <div className="event-row"><h2>Event notifications</h2><Link to="/events">All events →</Link></div>
    {status === 'loading' && <p>Loading invitations…</p>}
    {status === 'error' && <button onClick={refresh}>Retry notifications</button>}
    {status === 'ready' && !items.length && <p>Invitations and replies will appear here.</p>}
    <div aria-live="polite">
      {items.map(e => {
        const invite = e.invitations[0];
        const replies = e.invitations.filter(i => i.status !== 'pending').map(i => i.name + ' ' + i.status);
        return <Link key={e._id} className="event-note" to={eventURL(e._id)}>
          <strong>{e.name}</strong>
          <span>{e.own ? [...replies, e.count + ' registered'].join(' · ')
            : [invite?.status === 'pending' && Date.parse(e.start)>Date.now() ? 'You’re invited · Respond' : invite && 'Invitation ' + invite.status, e.registered && 'Registered'].filter(Boolean).join(' · ')}</span>
        </Link>;
      })}
    </div>
  </section>;
}

function localDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(+date - date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

function EventForm({ event, done, cancel }) {
  const [users,setUsers] = useState([]);
  const [search,setSearch] = useState('');
  const [ids,setIds] = useState([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  useEffect(() => {
    if (event) return;
    Promise.all([getUsers(),getFollowing()]).then(results => {
      const all = results.flatMap(r=>r.data.users);
      setUsers([...new Map(all.map(u=>[u._id,u])).values()].sort((a,b)=>poet(a).localeCompare(poet(b))));
    }).catch(()=>setError(true));
  },[event]);
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const parse = key => new Date(event?.[key] && data.get(key) === localDate(event[key]) ? event[key] : data.get(key));
    const start = parse('start');
    const end = parse('end');
    if (!(start > new Date()) && +start !== Date.parse(event?.start)) return toast.error('Select a future date and time.');
    if (!(end > start && end > new Date())) return toast.error('End date and time must be after the start and in the future.');
    if (data.get('poster').size > 4194304) return toast.error('Choose a poster up to 4 MB.');
    data.set('start',start.toISOString());
    data.set('end',end.toISOString());
    if (event) {
      data.set('revision',event.revision || 0);
      if (!data.get('poster').size) data.delete('poster');
    } else data.set('invitees',JSON.stringify(ids));
    setBusy(true);
    try {
      if (event) {
        const {data: result} = await API.put('/events/'+event._id,data);
        if (!result.changed) toast('No changes. No emails sent.');
        else if (result.failedEmails) toast.error('Event saved. Emails sent: '+result.sent+'. Failed: '+result.failedEmails+'.',{duration:8000});
        else toast.success('Event saved. Emails sent: '+result.sent+'.');
        done(event._id);
        return;
      }
      const result = await API.post('/events',data);
      toast.success('Event published');
      if (result.data.failedEmails) toast.error(result.data.failedEmails + ' emails failed. Dashboard invitations were saved.');
      done(result.data.id);
    } catch (err) { toast.error(message(err)); setBusy(false); }
  }
  return <form className="event-form" onSubmit={submit}>
    <h2>{event?'Edit event':'Host a gathering'}</h2>
    <label>Event name<input required name="name" defaultValue={event?.name} maxLength={100} placeholder="Open mic, poetry reading or concert" /></label>
    <label>{event?'Replace poster (optional)':'Poster'} · up to 4 MB<input required={!event} name="poster" type="file" accept="image/jpeg,image/png,image/webp,image/gif" /></label>
    <p>Local time · {zone}</p>
    <div className="event-dates">
      <label>Start date and time<input required name="start" type="datetime-local" defaultValue={localDate(event?.start)} readOnly={Date.parse(event?.start)<=Date.now()} /></label>
      <label>End date and time<input required name="end" type="datetime-local" defaultValue={localDate(event?.end)} /></label>
    </div>
    <label>Venue and address<input required name="address" defaultValue={event?.address} maxLength={300} placeholder="Venue, street, city" /></label>
    {event ? <p>Saving changes emails all registered attendees. Leave the poster blank to keep the current image.</p> : <>
    <label>Invite poets · {ids.length}/20<input type="search" placeholder="Search by name or pen name" value={search} onChange={e=>setSearch(e.target.value)} /></label>
    {error && <p role="alert">Couldn’t load poets. Close and reopen this form to retry.</p>}
    <div className="invite-list">
      {users.filter(u=>[poet(u),u.firstName,u.lastName].join(' ').toLowerCase().includes(search.trim().toLowerCase())).map(u=>
        <label key={u._id}><input type="checkbox" checked={ids.includes(u._id)}
          disabled={ids.length>=20 && !ids.includes(u._id)}
          onChange={e=>setIds(e.target.checked?[...ids,u._id]:ids.filter(id=>id!==u._id))} />{poet(u)}</label>)}
    </div>
    <p>Publishing lists this event publicly and sends each selected poet a dashboard invitation and email.</p>
    </>}
    <div className="event-row"><button disabled={busy} className="ink-btn">{event ? (busy?'Saving…':'Save changes') : (busy?'Publishing…':'Publish event')}</button>
      <button type="button" disabled={busy} onClick={cancel}>Cancel</button></div>
  </form>;
}

// Keep guest input in memory only during the sign-in trip.
let registrationDraft;

function Gathering({event:e, mine, refresh, selected, registrationOnly}) {
  const {user} = useAuth();
  const [draft] = useState(() => user && registrationOnly && registrationDraft?.id === e._id
    ? registrationDraft : null);
  useEffect(() => { registrationDraft = null; }, []);
  const [register,setRegister] = useState(false);
  const [showPeople,setShowPeople] = useState(false);
  const [editing,setEditing] = useState(null);
  const [busy,setBusy] = useState(false);
  const invite = !mine?.own && mine?.invitations[0];
  const url = '/events/' + e._id;
  async function act(task) {
    setBusy(true);
    try {
      const {data} = await task();
      setRegister(false);
      toast.success(data.registered?'Registration confirmed':'Invitation ' + data.status);
      if (data.failedEmails) toast.error('Reply saved. The organiser’s email could not be delivered.');
      refresh();
    } catch (err) { toast.error(message(err)); }
    finally { setBusy(false); }
  }
  if (editing && mine?.own) return <article className="gathering selected">
    <img src={editing.poster} alt="Current event poster" />
    <EventForm event={editing} cancel={()=>setEditing(null)} done={()=>{setEditing(null);refresh();}} />
  </article>;
  return <article className={'gathering' + (selected?' selected':'')}>
    <img src={e.poster} alt={e.name + ' poster'} loading="lazy" />
    <div className="event-details">
      <div><time dateTime={e.start}>{when(e.start)}</time>
        {e.end && <> – <time dateTime={e.end}>{when(e.end)}</time></>} · {zone}
      </div>
      <h2>{e.name}</h2><p>{e.address}</p><p>Hosted by {poet(e.host)}</p>
      {mine?.own ? <>
        <dl className="attendance-totals">
          {[['Registered',mine.count],['Invited',mine.invitations.length],
            ['Accepted',mine.invitations.filter(i=>i.status==='accepted').length],
            ['Pending',mine.invitations.filter(i=>i.status==='pending').length]
          ].map(([title,total])=><div key={title}><dt>{title}</dt><dd>{total}</dd></div>)}
        </dl>
        <div className="event-row">
        <button className="ink-btn" onClick={()=>setEditing(e)}>Edit Event</button>
        <button aria-expanded={showPeople} onClick={()=>setShowPeople(!showPeople)}>
          {showPeople?'Hide attendees':'View attendees'}
        </button>
        </div>
      </> : Date.parse(e.start)<=Date.now() ? <strong>Live now · {mine?.registered?'Registered':'Registration closed'}</strong>
      : !user && !registrationOnly ? <Link className="ink-btn" to="/" onClick={()=>sessionStorage.setItem('yp_event',e._id)}>Sign in to register</Link> : <>
        {invite && (invite.status === 'pending' ? <div className="event-row">
          <button className="ink-btn" disabled={busy} onClick={()=>act(()=>API.put(url+'/respond',{status:'accepted'}))}>Accept invite</button>
          <button disabled={busy} onClick={()=>act(()=>API.put(url+'/respond',{status:'declined'}))}>Decline</button>
        </div> : <p>Invitation {invite.status}</p>)}
        {mine?.registered ? <strong>Registration confirmed</strong> : register || registrationOnly ?
          <form className="event-form" onSubmit={ev=>{
            ev.preventDefault();
            if (!user) return;
            const data = Object.fromEntries(new FormData(ev.currentTarget));
            act(()=>API.post(url+'/register',data));
          }}>
            <label>Your name<input name="name" required defaultValue={draft?.name || (user ? poet(user) : '')} maxLength={100} /></label>
            <label>Mobile number<input type="tel" name="mobile" required defaultValue={draft?.mobile || user?.mobile || ''} /></label>
            <label>Registered email<input readOnly value={user?.email || ''} placeholder="Filled in after sign-in" /></label>
            <p>These details will be shared with the organiser.</p>
            <div className="event-row">
              {user ? <button disabled={busy} className="ink-btn">Confirm registration</button> :
                <Link className="ink-btn" to="/" onClick={ev=>{
                  const fields = new FormData(ev.currentTarget.closest('form'));
                  registrationDraft = {id:e._id,name:fields.get('name'),mobile:fields.get('mobile')};
                  sessionStorage.setItem('yp_event',e._id);
                }}>Sign in to register</Link>}
              {registrationOnly ? <Link to="/events">Cancel</Link> :
                <button type="button" onClick={()=>setRegister(false)}>Cancel</button>}
            </div>
          </form> : <button className="ink-btn" onClick={()=>setRegister(true)}>Register</button>}
      </>}
    </div>
    {mine?.own && showPeople && <Attendance event={mine} />}
  </article>;
}

export default function Events({registrationOnly = false}) {
  const {user,loading} = useAuth();
  const [params,setParams] = useSearchParams();
  const selected = params.get('event');
  // Both the auth guard and the login handler need the same redirect until arrival.
  useEffect(() => {
    if (registrationOnly && user && selected === sessionStorage.getItem('yp_event')) {
      sessionStorage.removeItem('yp_event');
    }
  }, [registrationOnly, user, selected]);
  const creating = !registrationOnly && user && params.has('create');
  const list = useEvents('/events');
  const dashboard = useEvents('/events/dashboard',!!user);
  const events = registrationOnly ? list.items.filter(e=>e._id===selected)
    : [...list.items].sort((a,b)=>Number(b._id===selected)-Number(a._id===selected));
  const waiting = list.status==='loading' || (registrationOnly && user && dashboard.status==='loading');
  const refresh = () => { list.refresh(); dashboard.refresh(); };
  if (loading) return null;
  return <PageLayout>
    <div className="event-page">
      <div className="event-row"><h1>{registrationOnly ? 'Event registration' : 'Poetry events'}</h1>
        {registrationOnly ? <Link to="/events">All events</Link> : !user && <Link to="/">Back to Youth Poetry</Link>}
      </div>
      {creating ? <EventForm cancel={()=>setParams({})} done={id=>{setParams({event:id});refresh();}} /> : <>
        {(list.status==='error' || (user && dashboard.status==='error')) && <button onClick={refresh}>Couldn’t load events. Retry</button>}
        {waiting && <p>Loading events…</p>}
        {list.status==='ready' && !events.length && <p>{registrationOnly ? 'This event is no longer available.' : 'No upcoming events yet.'}</p>}
        {(!registrationOnly || !user || dashboard.status==='ready') && events.map(e=><Gathering key={e._id} event={e} selected={e._id===selected} registrationOnly={registrationOnly}
          mine={dashboard.items.find(d=>d._id===e._id)} refresh={refresh} />)}
      </>}
    </div>
  </PageLayout>;
}
