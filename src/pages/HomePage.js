import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUsers, getFollowing, toggleFollow } from '../utils/api';
import Reading from './Reading';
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

export default function HomePage() {
  const [suggested, setSuggested] = useState([]);
  const [following, setFollowing] = useState([]);
  const [status, setStatus] = useState('loading');
  const [pending, setPending] = useState({});
  const [chatUser, setChatUser] = useState(null);
  const [limit, setLimit] = useState(6);
  const grid = useRef(null);

  useEffect(() => {
    const cards = grid.current;
    // Keep native scrolling in the lists. Route wheel input over card edges
    // and headings to the same list, including when it has nothing to scroll.
    function scrollCard(event) {
      if (!event.deltaY || event.ctrlKey || event.metaKey || !event.cancelable) return;
      const card = event.target.closest('.poetry-grid > section');
      if (!card) return;
      const content = card.querySelector('.reading-content, .poet-list');
      if (content?.contains(event.target) && content.scrollHeight > content.clientHeight) return;
      event.preventDefault();
      if (!content) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? content.clientHeight : 1;
      content.scrollTop += event.deltaY * unit;
    }
    cards.addEventListener('wheel', scrollCard, { passive: false });
    return () => cards.removeEventListener('wheel', scrollCard);
  }, []);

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
          <div className="poetry-grid" ref={grid}>
            <Reading />
            {status === 'ready' && <>
              <section className="poetry-panel conversations" id="messages" tabIndex={-1}>
                <h2><i aria-hidden="true" className="fa-regular fa-comments" />Messages</h2>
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
                <h2><i aria-hidden="true" className="fa-solid fa-user-plus" />Suggested for you</h2>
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
          </div>
        </div>
      </PageLayout>
      {chatUser && <ChatBox key={chatUser._id} user={chatUser} onClose={() => setChatUser(null)} />}
    </>
  );
}
