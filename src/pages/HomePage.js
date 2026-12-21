import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUsers, getFollowing, toggleFollow, getAllVideos } from '../utils/api';
import Reading from './Reading';
import { DashboardEvents } from './Events';
import PageLayout from '../components/PageLayout';
import ChatBox from '../components/ChatBox';
import './HomePage.css';

function nameOf(user) {
  return user.penName || [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Poet';
}

function Avatar({ user }) {
  const [failed, setFailed] = useState(false);
  return user.avatar && !failed
    ? <img className="poet-avatar" alt="" src={user.avatar} onError={() => setFailed(true)} />
    : <span className="poet-avatar" aria-hidden="true">{nameOf(user).slice(0, 2).toUpperCase()}</span>;
}

function LatestShort() {
  const [video, setVideo] = useState();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    getAllVideos({ limit: 1 }).then(({ data }) => {
      if (active) setVideo(data.videos?.[0] || null);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  if (failed || video === null) return null;
  return (
    <section className="poetry-panel latest-short">
      <h2>Latest short</h2>
      {video ? <>
        <video controls playsInline preload="metadata" aria-label={video.title}
          src={video.videoUrl} onError={() => setFailed(true)} />
        <h3>{video.title}</h3>
        {video.author && <Link to={'/user/' + video.author._id}>{nameOf(video.author)}</Link>}
      </> : <p>Loading video…</p>}
    </section>
  );
}

export default function HomePage() {
  const [suggested, setSuggested] = useState([]);
  const [following, setFollowing] = useState([]);
  const [status, setStatus] = useState('loading');
  const [pending, setPending] = useState({});
  const [chatUser, setChatUser] = useState(null);
  const [limit, setLimit] = useState(6);

  const loadUsers = useCallback(async () => {
    setStatus('loading');
    try {
      const [sug, fol] = await Promise.all([getUsers(), getFollowing()]);
      setSuggested(sug.data.users || []);
      setFollowing(fol.data.users || []);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  async function follow(user) {
    const id = user._id;
    setPending(prev => ({ ...prev, [id]: true }));
    try {
      const { data } = await toggleFollow(id);
      if (data.isFollowing) {
        setSuggested(prev => prev.filter(u => u._id !== id));
        setFollowing(prev => [user, ...prev.filter(u => u._id !== id)]);
      } else {
        await loadUsers();
      }
    } catch {
      toast.error('Could not follow this poet. Please try again.');
    } finally {
      setPending(prev => ({ ...prev, [id]: false }));
    }
  }

  return (
    <>
      <PageLayout>
        <div className="poetry-home">
          <div className="event-row home-title"><h1>Poetry room</h1>
            <div className="event-row"><Link className="ink-btn" to="/write-text">Write a piece</Link>
            <Link className="outline-btn" to="/events?create=1">Create event</Link></div>
          </div>
          <DashboardEvents />
          {status === 'error' && <div role="alert" className="poetry-panel">
            Couldn’t load poets. <button onClick={loadUsers}>Try again</button>
          </div>}
          {status === 'loading' && <p role="status">Loading poets…</p>}
          {status === 'ready' && following.length > 0 && (
            <section className="poetry-panel">
              <h2>Following</h2>
              <div className="poet-strip">
                {following.map(u => (
                  <Link key={u._id} to={'/user/' + u._id} title={nameOf(u)}>
                    <Avatar user={u} /><span className="poet-name">{nameOf(u)}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <div className="poetry-grid">
            <Reading />
            <aside className="community">
            {status === 'ready' && <>
              <section className="poetry-panel conversations">
                <h2>Messages</h2>
                {following.length === 0 && <p>Follow a poet to start a conversation.</p>}
                <div className="poet-list">
                  {following.map(u => (
                    <button className="poet-row" key={u._id} onClick={() => setChatUser(u)}>
                      <Avatar user={u} /><span className="poet-name">{nameOf(u)}</span>
                      <i className="fa-regular fa-comment-dots" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
              <section className="poetry-panel suggestions">
                <h2>Suggested for you</h2>
                {!suggested.length && <p>No new suggestions right now.</p>}
                <div className="poet-list">
                  {suggested.slice(0, limit).map(u => (
                    <div className="poet-row" key={u._id}>
                      <Link to={'/user/' + u._id} title={nameOf(u)}>
                        <Avatar user={u} /><span className="poet-name">{nameOf(u)}</span>
                      </Link>
                      <button disabled={pending[u._id]} onClick={() => follow(u)}
                        aria-label={'Follow ' + nameOf(u)}>{pending[u._id] ? '…' : 'Follow'}</button>
                    </div>
                  ))}
                  {suggested.length > limit &&
                    <button onClick={() => setLimit(n => n + 6)}>Show more</button>}
                </div>
              </section>
            </>}
            <LatestShort />
            </aside>
          </div>
        </div>
      </PageLayout>
      {chatUser && <ChatBox key={chatUser._id} user={chatUser} onClose={() => setChatUser(null)} />}
    </>
  );
}
