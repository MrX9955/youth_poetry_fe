import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import ChatBox from '../components/ChatBox';
import { useAuth } from '../context/AuthContext';
import { getInbox, getUserProfile } from '../utils/api';
import { EventNotifications } from './Events';
import './Notifications.css';

export default function Notifications() {
  const { user } = useAuth();
  const [chat, setChat] = useState(null);
  const [unread, setUnread] = useState(null);
  const [activity, setActivity] = useState(undefined);
  const [refresh, setRefresh] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (document.hidden) return;
      try {
        const { data } = await getInbox();
        if (active) {
          setUnread(data.conversations.filter(c => c.contact && c.unread > 0));
          setFailed(false);
        }
      } catch { if (active) setFailed(true); }
    };
    load();
    const timer = setInterval(load, 15000);
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', load);
    };
  }, [refresh]);

  useEffect(() => {
    let active = true;
    getUserProfile(user._id).then(({ data }) => {
      const works = [...data.posts, ...data.videos].map(work => ({
        id: work._id, title: work.title || work.content?.slice(0, 55) || 'Untitled',
        count: work.likes.filter(id => id !== user._id).length
      })).filter(work => work.count);
      if (active) setActivity({ works, followers: data.user.followersCount });
    }).catch(() => { if (active) setActivity(null); });
    return () => { active = false; };
  }, [user._id, refresh]);

  return <>
    <PageLayout>
      <div className="notifications-page">
        <div className="event-row"><h1>Notifications</h1><Link to="/home">Back to home</Link></div>
        <EventNotifications />
        <section className="notice-board">
          <h2>Messages</h2>
          {failed ? <button onClick={()=>setRefresh(n=>n+1)}>Retry messages</button>
            : !unread ? <p>Loading messages…</p> : !unread.length && <p>No unread messages.</p>}
          {unread?.map(({contact, unread: count}) => (
            <button key={contact._id} className="event-note" onClick={()=>setChat(contact)}>
              <strong>{contact.penName || contact.firstName}</strong><span>{count} unread</span>
            </button>
          ))}
        </section>
        <section className="notice-board">
          <div className="event-row"><h2>Followers and likes</h2>
            <button onClick={()=>setRefresh(n=>n+1)}>Refresh</button>
          </div>
          {activity === undefined ? <p>Loading activity…</p> : activity ? <>
            <p>{activity.followers} {activity.followers === 1 ? 'follower' : 'followers'}</p>
            {activity.works.map(w=><Link key={w.id} className="event-note" to="/my-files">
              <strong>{w.title}</strong><span>{w.count} {w.count === 1 ? 'like' : 'likes'}</span>
            </Link>)}
          </> : <p>Activity unavailable. Try refreshing.</p>}
        </section>
      </div>
    </PageLayout>
    {chat && <ChatBox user={chat} onClose={()=>{setChat(null);setRefresh(n=>n+1);}} />}
  </>;
}
