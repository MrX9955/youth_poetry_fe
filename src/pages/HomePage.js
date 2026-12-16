import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsers, getFollowing, toggleFollow } from '../utils/api';
import PageLayout from '../components/PageLayout';
import ChatBox from '../components/ChatBox';

const COLORS = ['#5b21b6','#7c3aed','#6d28d9','#4c1d95','#7c3aed','#5b21b6','#4c1d95','#6d28d9'];
const SAMPLE_VIDEO = 'https://res.cloudinary.com/demo/video/upload/dog.mp4';

function getInitials(u) {
  if (u.penName) return u.penName.slice(0,2).toUpperCase();
  return ((u.firstName?.[0]||'')+(u.lastName?.[0]||'')).toUpperCase();
}
function getDisplayName(u) {
  return u.penName || `${u.firstName} ${u.lastName}`;
}

function Av({ user, index=0, size=44, active=false, onClick }) {
  const st = {
    width:size, height:size, borderRadius:'50%',
    display:'flex', alignItems:'center', justifyContent:'center',
    color:'#fff', fontWeight:700, fontSize:Math.floor(size*0.32),
    flexShrink:0, objectFit:'cover',
    cursor: onClick ? 'pointer' : 'default',
    outline: active ? '3px solid #c9a84c' : '2.5px solid #5b21b6',
    outlineOffset:3,
    background: COLORS[index % COLORS.length],
  };
  if (user.avatar)
    return <img src={user.avatar} alt={getDisplayName(user)} style={st} onClick={onClick}/>;
  return <div style={st} onClick={onClick}>{getInitials(user)}</div>;
}

export default function HomePage() {
  const { user: me } = useAuth();
  const navigate = useNavigate();

  const [suggested,    setSuggested]    = useState([]);
  const [following,    setFollowing]    = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [followPending,setFollowPending]= useState({});
  const [chatUser,     setChatUser]     = useState(null);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const [sug, fol] = await Promise.all([getUsers(), getFollowing()]);
      setSuggested(sug.data.users || []);
      setFollowing(fol.data.users || []);
    } catch { setSuggested([]); setFollowing([]); }
    finally { setLoadingUsers(false); }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleFollow = async (uid) => {
    setFollowPending(p=>({...p,[uid]:true}));
    try {
      const res = await toggleFollow(uid);
      if (res.data.isFollowing) {
        const u = suggested.find(x=>x._id===uid);
        if(u){ setSuggested(p=>p.filter(x=>x._id!==uid)); setFollowing(p=>[...p,u]); }
      } else {
        const u = following.find(x=>x._id===uid);
        if(u){ setFollowing(p=>p.filter(x=>x._id!==uid)); setSuggested(p=>[u,...p]); }
      }
    } catch{} finally{ setFollowPending(p=>({...p,[uid]:false})); }
  };

  return (
    <PageLayout>
      {/* ── 3-column wrapper ─────────────────────────────── */}
      <div style={st.wrap} className="hp-wrap">

        {/* ═══ LEFT ═══════════════════════════════════════ */}
        <div style={st.left} className="hp-left">
          {/* top links */}
          <div style={st.leftTop}>
            <button style={st.textLink} onClick={()=>navigate('/write-text')}>Create Event</button>
            <button style={st.textLink}>Notification</button>
          </div>

          {/* bottom user */}
          <div style={st.leftBottom}>
            <button style={{...st.textLink, marginBottom:14}} onClick={()=>navigate('/profile')}>
              Switch Account
            </button>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8}}>
              {me
                ? <Av user={me} index={0} size={56} active onClick={()=>navigate('/profile')}/>
                : <div style={{width:56,height:56,borderRadius:'50%',background:'var(--gray-200)'}}/>
              }
              <span style={st.userName}>{me ? getDisplayName(me) : 'User Name'}</span>
            </div>
          </div>
        </div>

        {/* ═══ CENTER ══════════════════════════════════════ */}
        <div style={st.center} className="hp-center">

          {/* Stories ── full width of center */}
          <div style={st.storiesBox}>
            <div style={st.storiesRow}>
              {/* logged-in user first */}
              {me && (
                <div style={st.storyItem} onClick={()=>navigate('/profile')}>
                  <Av user={me} index={0} size={54} active/>
                  <span style={st.storyName}>{getDisplayName(me)}</span>
                </div>
              )}
              {loadingUsers
                ? Array.from({length:5}).map((_,i)=>(
                    <div key={i} style={st.storyItem}>
                      <div style={{width:54,height:54,borderRadius:'50%',background:'#e5e7eb',
                        outline:'2.5px solid #e5e7eb',outlineOffset:3}}/>
                      <div style={{width:40,height:9,background:'#e5e7eb',borderRadius:4,marginTop:5}}/>
                    </div>
                  ))
                : following.map((u,i)=>(
                    <div key={u._id} style={st.storyItem}
                      onClick={()=>navigate(`/user/${u._id}`)}>
                      <Av user={u} index={i+1} size={54}/>
                      <span style={st.storyName}>{getDisplayName(u)}</span>
                    </div>
                  ))
              }
              {!loadingUsers && following.length===0 && (
                <span style={{fontSize:12,color:'var(--text-muted)',alignSelf:'center',paddingLeft:4}}>
                  Follow poets to see them here
                </span>
              )}
            </div>
          </div>

          {/* Video + Messages ── same row, same height */}
          <div style={st.mediaRow} className="hp-media-row">

            {/* 9:16 video */}
            <div style={st.videoBox} className="hp-video-box">
              <div style={st.vidControls}>
                <button style={st.vidBtn}><i className="fa-solid fa-pause"/></button>
                <button style={st.vidBtn}><i className="fa-solid fa-volume-high"/></button>
              </div>
              <button style={st.vidMore}><i className="fa-solid fa-ellipsis-vertical"/></button>
              <video src={SAMPLE_VIDEO} autoPlay muted loop playsInline style={st.video}/>
              <div style={st.vidCaption}>rim jhim gire sawan...</div>
            </div>

            {/* Messages */}
            <div style={st.msgBox} className="hp-msg-box">
              {/* Header */}
              <div style={st.msgHeader}>
                <i className="fa-regular fa-comment-dots"
                   style={{color:'var(--purple)',marginRight:9,fontSize:16}}/>
                Messages
              </div>
              {/* List */}
              <div style={st.msgList}>
                {loadingUsers
                  ? Array.from({length:5}).map((_,i)=>(
                      <div key={i} style={{...st.msgRow,opacity:0.35}}>
                        <div style={{width:40,height:40,borderRadius:'50%',background:'#e5e7eb',flexShrink:0}}/>
                        <div style={{flex:1}}>
                          <div style={{height:12,background:'#e5e7eb',borderRadius:4,width:'50%',marginBottom:5}}/>
                          <div style={{height:10,background:'#f3f4f6',borderRadius:4,width:'72%'}}/>
                        </div>
                      </div>
                    ))
                  : following.length===0
                    ? (
                      <div style={{display:'flex',flexDirection:'column',alignItems:'center',
                        justifyContent:'center',flex:1,gap:8,padding:'20px 0'}}>
                        <i className="fa-regular fa-comment-dots"
                           style={{fontSize:28,color:'var(--gray-300)'}}/>
                        <p style={{fontSize:12,color:'var(--text-muted)',margin:0,textAlign:'center'}}>
                          Follow poets to start messaging
                        </p>
                      </div>
                    )
                    : following.map((u,i)=>(
                        <div key={u._id} style={st.msgRow}
                          onClick={()=>setChatUser(u)}
                          onMouseEnter={e=>e.currentTarget.style.background='var(--purple-faint)'}
                          onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                          <Av user={u} index={i} size={40}/>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={st.msgName}>{getDisplayName(u)}</div>
                            <div style={st.msgSub}>
                              {u.penName ? `✍️ ${u.penName}` : 'Tap to message'}
                            </div>
                          </div>
                        </div>
                      ))
                }
              </div>
              {/* Footer */}
              <div style={st.msgFooter}>
                <span style={{fontSize:11,color:'var(--text-muted)',fontStyle:'italic'}}>
                  Coming soon — full messaging
                </span>
              </div>
            </div>

          </div>{/* /mediaRow */}
        </div>{/* /center */}

        {/* ═══ RIGHT ═══════════════════════════════════════ */}
        <div style={st.right} className="hp-right">

          {/* Suggested */}
          <div style={st.rightCard}>
            <div style={st.rightHead}>SUGGESTED FOR YOU</div>
            <div style={st.rightScroll}>
              {loadingUsers
                ? Array.from({length:5}).map((_,i)=>(
                    <div key={i} style={{...st.pRow,opacity:0.35}}>
                      <div style={{width:34,height:34,borderRadius:'50%',background:'#e5e7eb',flexShrink:0}}/>
                      <div style={{flex:1}}>
                        <div style={{height:11,background:'#e5e7eb',borderRadius:4,width:'65%',marginBottom:5}}/>
                        <div style={{height:9,background:'#f3f4f6',borderRadius:4,width:'45%'}}/>
                      </div>
                    </div>
                  ))
                : suggested.length===0
                  ? <p style={st.emptyTxt}>You're following everyone 🎉</p>
                  : suggested.map((u,i)=>(
                      <div key={u._id} style={st.pRow}>
                        <Av user={u} index={i} size={34} onClick={()=>navigate(`/user/${u._id}`)}/>
                        <div style={{flex:1,minWidth:0,cursor:'pointer'}}
                          onClick={()=>navigate(`/user/${u._id}`)}>
                          <div style={st.pName}>{getDisplayName(u)}</div>
                          <div style={st.pSub}>{u.penName?`✍️ ${u.penName}`:'Poet'}</div>
                        </div>
                        <button
                          style={{...st.followBtn,opacity:followPending[u._id]?0.5:1}}
                          disabled={followPending[u._id]}
                          onClick={()=>handleFollow(u._id)}>
                          Follow
                        </button>
                      </div>
                    ))
              }
            </div>
            {!loadingUsers && suggested.length>4 &&
              <button style={st.moreBtn}>More</button>}
          </div>

          {/* Following */}
          {!loadingUsers && following.length>0 && (
            <div style={st.rightCard}>
              <div style={st.rightHead}>
                FOLLOWING
                <span style={{marginLeft:'auto',fontSize:11,fontWeight:700,
                  color:'var(--purple)'}}>
                  {following.length}
                </span>
              </div>
              <div style={st.rightScroll}>
                {following.map((u,i)=>(
                  <div key={u._id} style={st.pRow}>
                    <Av user={u} index={i} size={34} onClick={()=>navigate(`/user/${u._id}`)}/>
                    <div style={{flex:1,minWidth:0,cursor:'pointer'}}
                      onClick={()=>navigate(`/user/${u._id}`)}>
                      <div style={st.pName}>{getDisplayName(u)}</div>
                      <div style={st.pSub}>{u.penName?`✍️ ${u.penName}`:'Poet'}</div>
                    </div>
                    <button
                      style={{...st.followBtn,color:'var(--text-muted)',fontWeight:500,
                        opacity:followPending[u._id]?0.5:1}}
                      disabled={followPending[u._id]}
                      onClick={()=>handleFollow(u._id)}>
                      Unfollow
                    </button>
                  </div>
                ))}
              </div>
              {following.length>3 && <button style={st.moreBtn}>More...</button>}
            </div>
          )}

        </div>{/* /right */}
      </div>{/* /wrap */}

      {chatUser && <ChatBox user={chatUser} onClose={()=>setChatUser(null)}/>}
      <style>{`
        @keyframes chatIn {
          from{opacity:0;transform:translateY(20px) scale(0.95);}
          to{opacity:1;transform:translateY(0) scale(1);}
        }
      `}</style>
    </PageLayout>
  );
}

/* ── styles ──────────────────────────────────────────────────── */
const CARD = {
  background:'var(--white)',
  border:'1px solid var(--gray-100)',
  borderRadius:'var(--radius)',
  boxShadow:'var(--shadow-xs)',
};

const st = {

  /* 3-column layout — left fixed, right fixed, center takes the rest */
  wrap:{
    display:'flex',
    gap:16,
    alignItems:'flex-start',
    width:'100%',
  },

  /* ── Left 130px ── */
  left:{
    width:130, flexShrink:0,
    ...CARD,
    padding:'16px 14px',
    display:'flex', flexDirection:'column',
    minHeight:460,
    position:'sticky', top:88,
  },
  leftTop:{ display:'flex', flexDirection:'column', gap:2 },
  leftBottom:{ marginTop:'auto', display:'flex', flexDirection:'column' },
  textLink:{
    background:'none', border:'none', cursor:'pointer',
    fontSize:13, fontWeight:600, color:'var(--text-primary)',
    padding:'9px 4px', textAlign:'left', borderRadius:6,
    display:'block', width:'100%',
  },
  userName:{ fontSize:12, fontWeight:600, color:'var(--text-secondary)', textAlign:'center' },

  /* ── Center flex:1 ── */
  center:{ flex:1, minWidth:0, display:'flex', flexDirection:'column', gap:14 },

  /* Stories */
  storiesBox:{ ...CARD, padding:'12px 16px' },
  storiesRow:{
    display:'flex', gap:18, overflowX:'auto',
    scrollbarWidth:'none', paddingTop:5, paddingBottom:5,
  },
  storyItem:{
    display:'flex', flexDirection:'column', alignItems:'center',
    gap:6, flexShrink:0, cursor:'pointer',
  },
  storyName:{
    fontSize:10, color:'var(--text-secondary)', fontWeight:500,
    maxWidth:62, textAlign:'center',
    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
  },

  /* Video + Messages row */
  mediaRow:{
    display:'flex', gap:14, alignItems:'stretch',
  },

  /* 9:16 video — fixed width */
  videoBox:{
    width:190, flexShrink:0,
    background:'#000',
    borderRadius:'var(--radius)',
    position:'relative', overflow:'hidden',
    aspectRatio:'9/16', maxHeight:400,
    boxShadow:'var(--shadow-md)',
  },
  video:{ width:'100%', height:'100%', objectFit:'cover', display:'block' },
  vidControls:{
    position:'absolute', top:10, left:10,
    display:'flex', gap:6, zIndex:2,
  },
  vidBtn:{
    width:28, height:28, borderRadius:'50%',
    background:'rgba(0,0,0,0.5)', border:'none',
    color:'#fff', fontSize:11, cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'center',
  },
  vidMore:{
    position:'absolute', top:10, right:10, zIndex:2,
    width:28, height:28, borderRadius:7,
    background:'rgba(0,0,0,0.5)', border:'none',
    color:'#fff', fontSize:13, cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'center',
  },
  vidCaption:{
    position:'absolute', bottom:10, left:10, right:10,
    background:'rgba(0,0,0,0.45)', borderRadius:7,
    padding:'5px 10px', fontSize:11,
    color:'rgba(255,255,255,0.9)',
  },

  /* Messages — fixed height matching video, internal list scrolls */
  msgBox:{
    flex:1, minWidth:0,
    ...CARD,
    display:'flex', flexDirection:'column',
    overflow:'hidden',
    height:400,       /* fixed — same as videoBox maxHeight */
    maxHeight:400,
  },
  msgHeader:{
    fontSize:15, fontWeight:700, color:'var(--text-primary)',
    padding:'13px 16px 11px',
    borderBottom:'1px solid var(--gray-100)',
    display:'flex', alignItems:'center',
    flexShrink:0,             /* header never shrinks */
  },
  msgList:{
    flex:1,
    overflowY:'auto',         /* THIS is what scrolls */
    scrollbarWidth:'thin',
    display:'flex', flexDirection:'column',
    minHeight:0,              /* critical — lets flex child scroll */
  },
  msgRow:{
    display:'flex', alignItems:'center', gap:12,
    padding:'10px 16px',
    borderBottom:'1px solid var(--gray-100)',
    cursor:'pointer', flexShrink:0,
    transition:'background 0.15s',
  },
  msgName:{ fontSize:13, fontWeight:700, color:'var(--text-primary)' },
  msgSub: { fontSize:11, color:'var(--text-muted)', marginTop:2 },
  msgFooter:{
    padding:'9px 16px', textAlign:'center',
    borderTop:'1px solid var(--gray-100)', flexShrink:0,
  },

  /* ── Right 185px ── */
  right:{
    width:185, flexShrink:0,
    display:'flex', flexDirection:'column', gap:14,
    position:'sticky', top:88,
  },
  rightCard:{ ...CARD, padding:'12px 13px' },
  rightHead:{
    fontSize:10, fontWeight:800,
    color:'var(--text-secondary)',
    letterSpacing:0.7, textTransform:'uppercase',
    marginBottom:10, display:'flex', alignItems:'center',
  },
  rightScroll:{ maxHeight:220, overflowY:'auto', scrollbarWidth:'thin' },

  pRow:{ display:'flex', alignItems:'center', gap:8, marginBottom:9 },
  pName:{ fontSize:12, fontWeight:600, color:'var(--text-primary)',
    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  pSub: { fontSize:10, color:'var(--text-muted)' },
  followBtn:{ fontSize:11, fontWeight:700, color:'var(--purple)',
    background:'none', border:'none', cursor:'pointer', flexShrink:0 },
  moreBtn:{ width:'100%', padding:'5px', background:'none', border:'none',
    color:'var(--purple)', fontSize:11, fontWeight:600,
    cursor:'pointer', textAlign:'center', marginTop:4 },
  emptyTxt:{ fontSize:11, color:'var(--text-muted)',
    textAlign:'center', padding:'8px 0', margin:0 },
};
