import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, toggleFollow, togglePostLike } from '../utils/api';
import PageLayout from '../components/PageLayout';
import { Comments, EditText } from '../components/TextActions';

const AVATAR_COLORS = ['#5b21b6', '#7c3aed', '#6d28d9', '#4c1d95'];

function getInitials(user) {
  if (user.penName) return user.penName.slice(0, 2).toUpperCase();
  return ((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase();
}

function getDisplayName(user) {
  return user.penName || `${user.firstName} ${user.lastName}`;
}

function timeAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function Avatar({ user, size = 80 }) {
  const style = {
    width: size, height: size, borderRadius: '50%', objectFit: 'cover',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontWeight: 700, fontSize: size * 0.3,
    background: AVATAR_COLORS[0], flexShrink: 0,
  };
  if (user.avatar) return <img src={user.avatar} alt="avatar" style={style} />;
  return <div style={style}>{getInitials(user)}</div>;
}

function PostCard({ post, myId, saved }) {
  const [liked, setLiked]   = useState(post.likes?.some(id => id === myId || id?._id === myId));
  const [likes, setLikes]   = useState(post.likes?.length || 0);
  const [liking, setLiking] = useState(false);

  const handleLike = async () => {
    if (liking) return;
    const prev = liked;
    setLiking(true);
    setLiked(!prev);
    setLikes(c => prev ? c - 1 : c + 1);
    try { await togglePostLike(post._id); }
    catch { setLiked(prev); setLikes(c => prev ? c + 1 : c - 1); }
    finally { setLiking(false); }
  };

  return (
    <div style={S.postCard}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={S.badge(post.type)}>
            {post.type === 'pdf' ? '📄 PDF' : post.type === 'image' ? '🖼 Image' : '📝 Poetry'}
          </span>
          {post.title && <span style={S.postTitle}>{post.title}</span>}
        </div>
        <span style={S.postMeta}>{timeAgo(post.createdAt)}</span>
      </div>

      {/* Text content */}
      {post.type === 'text' && post.content && (
        <p style={S.postText}>{post.content}</p>
      )}

      {/* Image */}
      {post.type === 'image' && post.fileUrl && (
        <img src={post.fileUrl} alt={post.title || 'post'} style={S.postImg} />
      )}

      {/* PDF */}
      {post.type === 'pdf' && post.fileUrl && (
        <a href={post.fileUrl} target="_blank" rel="noreferrer" style={S.pdfLink}>
          <i className="fa-solid fa-file-pdf" style={{ color: '#dc2626', marginRight: 8 }} />
          {post.title || 'View PDF'}
          <i className="fa-solid fa-arrow-up-right-from-square" style={{ marginLeft: 'auto', fontSize: 11 }} />
        </a>
      )}

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div style={S.tags}>
          {post.tags.map(t => <span key={t} style={S.tag}>#{t}</span>)}
        </div>
      )}

      {/* Actions */}
      <div style={S.actions}>
        <button onClick={handleLike} style={{ ...S.actionBtn, color: liked ? '#e11d48' : 'var(--text-muted)' }}>
          <i className={liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
          {likes > 0 && <span>{likes}</span>}
        </button>
        <Comments id={post._id}/>
        <EditText post={post} saved={saved}/>
        <button style={S.actionBtn}><i className="fa-solid fa-share-nodes" /></button>
        <button style={{ ...S.actionBtn, marginLeft: 'auto' }}><i className="fa-regular fa-bookmark" /></button>
      </div>
    </div>
  );
}

export default function UserProfilePage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { user: me } = useAuth();
  const myId = me?._id;

  const [profile,  setProfile]  = useState(null);
  const [posts,    setPosts]    = useState([]);
  const [videos,   setVideos]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [following, setFollowing] = useState(false);
  const [pending,   setPending]   = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getUserProfile(id)
      .then(res => {
        setProfile(res.data.user);
        setPosts(res.data.posts || []);
        setVideos(res.data.videos || []);
        setFollowing(res.data.user.isFollowing);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleFollow = async () => {
    setPending(true);
    try {
      const res = await toggleFollow(id);
      setFollowing(res.data.isFollowing);
      setProfile(p => ({
        ...p,
        followersCount: res.data.isFollowing ? p.followersCount + 1 : p.followersCount - 1,
      }));
    } catch {
      // silent
    } finally {
      setPending(false);
    }
  };

  if (loading) return (
    <PageLayout>
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div className="spinner" />
      </div>
    </PageLayout>
  );

  if (!profile) return (
    <PageLayout>
      <div style={{ textAlign: 'center', padding: 60 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>User not found.</p>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/home')}>Go Home</button>
      </div>
    </PageLayout>
  );

  const isOwn = myId === id;
  const allPosts = posts;
  const tabItems = activeTab === 'posts' ? allPosts : videos;

  return (
    <PageLayout>
      <div style={{ maxWidth: 780, margin: '0 auto' }}>

        {/* ── Profile Header ── */}
        <div style={S.profileCard}>
          <div style={S.profileTop} className="user-profile-top">
            <Avatar user={profile} size={90} />
            <div style={S.profileInfo}>
              <div style={S.profileName}>{getDisplayName(profile)}</div>
              {profile.penName && <div style={S.profilePen}>✍️ {profile.penName}</div>}
              <div style={S.profileStats} className="user-profile-stats">
                <span><strong>{profile.followersCount}</strong> followers</span>
                <span><strong>{profile.followingCount}</strong> following</span>
                <span><strong>{posts.length + videos.length}</strong> posts</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              {isOwn ? (
                <button className="btn btn-outline btn-sm" onClick={() => navigate('/profile')}>
                  Edit Profile
                </button>
              ) : (
                <button
                  className={`btn btn-sm ${following ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={handleFollow}
                  disabled={pending}
                >
                  {following ? 'Unfollow' : 'Follow'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={S.tabs}>
          {['posts', 'videos'].map(tab => (
            <button
              key={tab}
              style={{ ...S.tabBtn, ...(activeTab === tab ? S.tabBtnActive : {}) }}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'posts' ? `📝 Posts (${posts.length})` : `🎬 Videos (${videos.length})`}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        {tabItems.length === 0 ? (
          <div style={S.empty}>
            <i className="fa-solid fa-feather-pointed" style={{ fontSize: 28, color: 'var(--purple)', marginBottom: 10 }} />
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>No {activeTab} yet.</p>
          </div>
        ) : activeTab === 'posts' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {posts.map(p => <PostCard key={p._id} post={p} myId={myId}
              saved={updated=>setPosts(old=>old.map(item=>item._id===updated._id ? updated : item))} />)}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {videos.map(v => (
              <div key={v._id} style={S.postCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={S.badge('video')}>🎬 Reel</span>
                  <span style={S.postMeta}>{timeAgo(v.createdAt)}</span>
                </div>
                {v.title && <p style={S.postTitle}>{v.title}</p>}
                <div style={{ background: '#000', borderRadius: 10, overflow: 'hidden', marginBottom: 10 }}>
                  <video src={v.videoUrl} poster={v.thumbnail || undefined} controls style={{ width: '100%', maxHeight: 420 }} />
                </div>
                {v.description && <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>{v.description}</p>}
                <div style={S.actions}>
                  <button style={S.actionBtn}><i className="fa-regular fa-heart" />{v.likes?.length > 0 && <span>{v.likes.length}</span>}</button>
                  <Comments id={v._id} video/>
                  <button style={S.actionBtn}><i className="fa-solid fa-share-nodes" /></button>
                  <button style={{ ...S.actionBtn, marginLeft: 'auto' }}><i className="fa-regular fa-bookmark" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

const S = {
  profileCard: { background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-100)', boxShadow: 'var(--shadow-sm)', padding: '24px 28px', marginBottom: 20 },
  profileTop: { display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' },  profileInfo: { display: 'flex', flexDirection: 'column', gap: 4 },
  profileName: { fontFamily: 'Cinzel, serif', fontSize: 20, fontWeight: 700, color: 'var(--deep-purple)' },
  profilePen: { fontSize: 13, color: 'var(--text-muted)' },
  profileStats: { display: 'flex', gap: 20, fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 },

  tabs: { display: 'flex', gap: 0, borderBottom: '2px solid var(--gray-200)', marginBottom: 20 },
  tabBtn: { padding: '10px 20px', fontSize: 13, fontWeight: 600, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', borderBottom: '2.5px solid transparent', marginBottom: -2, transition: 'all 0.2s' },
  tabBtnActive: { color: 'var(--purple)', borderBottomColor: 'var(--purple)' },

  postCard: { background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', boxShadow: 'var(--shadow-xs)', overflow: 'hidden', padding: '16px' },
  postTitle: { fontSize: 14, fontWeight: 700, color: 'var(--deep-purple)', fontFamily: 'Cinzel, serif' },
  postMeta: { fontSize: 11, color: 'var(--text-muted)' },
  postText: { fontFamily: 'Cormorant Garamond, serif', fontSize: 17, lineHeight: 1.75, color: 'var(--text-primary)', whiteSpace: 'pre-wrap', marginBottom: 10 },
  postImg: { width: '100%', borderRadius: 10, marginBottom: 10, objectFit: 'contain', maxHeight: 420 },
  pdfLink: { display: 'flex', alignItems: 'center', padding: '12px 16px', background: 'var(--gray-50)', borderRadius: 10, border: '1px solid var(--gray-200)', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none', marginBottom: 10 },

  badge: (type) => ({
    fontSize: 10, fontWeight: 600, padding: '3px 9px', borderRadius: 99,
    background: type === 'video' ? '#ede9fe' : type === 'image' ? '#fef3c7' : type === 'pdf' ? '#fee2e2' : '#f0fdf4',
    color:      type === 'video' ? '#5b21b6' : type === 'image' ? '#d97706' : type === 'pdf' ? '#dc2626' : '#16a34a',
  }),

  tags: { display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 },
  tag: { fontSize: 10, color: 'var(--purple)', background: 'var(--purple-faint)', padding: '2px 8px', borderRadius: 99, fontWeight: 500 },

  actions: { display: 'flex', alignItems: 'center', gap: 2, paddingTop: 10, borderTop: '1px solid var(--gray-100)', marginTop: 8 },
  actionBtn: { display: 'flex', alignItems: 'center', gap: 5, padding: '6px 9px', borderRadius: 8, border: 'none', background: 'none', cursor: 'pointer', fontSize: 15, color: 'var(--text-muted)', fontWeight: 500 },

  empty: { background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', padding: '48px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' },
};
