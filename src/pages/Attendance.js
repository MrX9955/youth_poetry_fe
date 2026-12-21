import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import './Attendance.css';

export default function Attendance({ event }) {
  const [guests, setGuests] = useState(null);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    setError(false);
    API.get('/events/' + event._id + '/attendees')
      .then(({ data }) => { if (active) setGuests(data.attendees); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [event._id, event.count, retry]);

  if (error) return <button className="attendance" onClick={()=>setRetry(n=>n+1)}>Retry loading attendees</button>;
  if (!guests) return <p className="attendance" role="status">Loading attendees…</p>;

  // Match by account, since the registration name can differ from the pen name.
  const people = new Map(event.invitations.map(i => [i.userId, i]));
  for (const guest of guests) {
    const invite = people.get(guest.userId);
    people.set(guest.userId, { ...invite, ...guest, penName: invite?.name });
  }
  const rows = [...people.values()].filter(p => {
    if (filter === 'All') return true;
    if (filter === 'Registered') return !!p.email;
    if (filter === 'Invited') return !!p.status;
    return p.status === filter.toLowerCase();
  });

  return <section className="attendance" aria-label="Event attendees">
    <div className="attendance-filters">
      {['All','Registered','Invited','Accepted','Pending','Declined'].map(label =>
        <button key={label} aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label}</button>
      )}
    </div>
    <table aria-label={'Attendees for ' + event.name}>
      <thead><tr><th>Name</th><th>Registration</th><th>Invitation</th><th>Mobile</th><th>Email</th></tr></thead>
      <tbody>{rows.map(p=><tr key={p.userId}>
        <th scope="row">{p.name}{p.penName && p.penName !== p.name && <small>{p.penName}</small>}</th>
        <td data-label="Registration"><span className={p.email?'registered':''}>{p.email?'Registered':'Not registered'}</span></td>
        <td data-label="Invitation"><span className={p.status}>{p.status || 'Not invited'}</span></td>
        <td data-label="Mobile">{p.mobile || '—'}</td>
        <td data-label="Email">{p.email || '—'}</td>
      </tr>)}</tbody>
    </table>
    {!rows.length && <p role="status">No attendees in this group.</p>}
  </section>;
}
