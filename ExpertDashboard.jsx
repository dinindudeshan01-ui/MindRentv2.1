import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db, getExpertBookings, updateBookingStatus, updateGhostProgress } from '../../firebase';
import { sendReviewRequestEmail } from '../../services/emailService';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Icon, IconCircle } from '../../components/Icons';
import { DotMatrix, StarField, RadialGlow, CircuitLines } from '../../components/Backgrounds';

const TABS = [
  { id:'overview',  icon:'chart',    label:'Overview' },
  { id:'bookings',  icon:'calendar', label:'Sessions' },
  { id:'profile',   icon:'user',     label:'Profile' },
  { id:'ghost',     icon:'brain',    label:'Ghost' },
];

const STATUS_STYLE = {
  confirmed: { bg:'rgba(59,130,246,0.1)', color:'#93C5FD', label:'Confirmed' },
  completed: { bg:'rgba(16,185,129,0.1)', color:'#6EE7B7', label:'Completed' },
  cancelled: { bg:'rgba(220,38,38,0.1)',  color:'#FCA5A5', label:'Cancelled' },
  pending:   { bg:'rgba(234,179,8,0.1)',  color:'#FCD34D', label:'Pending' },
};

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'24px',position:'relative',overflow:'hidden',transition:'border-color .2s' }}
      onMouseEnter={e=>e.currentTarget.style.borderColor=`${color}30`}
      onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
      <div style={{ position:'absolute',top:0,left:0,right:0,height:'2px',background:`linear-gradient(90deg,${color},transparent)` }}/>
      <DotMatrix color="rgba(255,255,255,0.04)" spacing={22}/>
      <div style={{ position:'relative',zIndex:1 }}>
        <IconCircle name={icon} size={38} iconSize={16} color={color} bg={`${color}12`} border={`${color}20`} style={{ marginBottom:'14px' }}/>
        <div style={{ fontFamily:'var(--f-head)',fontSize:'32px',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',lineHeight:1,marginBottom:'6px' }}>{value}</div>
        <div style={{ fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'600',letterSpacing:'1px',color:'var(--t2)',textTransform:'uppercase' }}>{label}</div>
        {sub && <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1.5px',marginTop:'3px' }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function ExpertDashboard() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [tab, setTab]         = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [dbUser, setDbUser]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);
  const [profileForm, setProfileForm] = useState({ rate:'', experience:'', specialty:'', bio:'', phone:'' });

  useEffect(() => { const h=()=>setIsMobile(window.innerWidth<=900); window.addEventListener('resize',h); return()=>window.removeEventListener('resize',h); },[]);

  useEffect(() => {
    if (!user) { nav('/auth'); return; }
    const uid = user.uid || user.email;
    getDoc(doc(db,'users',uid)).then(snap=>{
      const data = snap.exists() ? snap.data() : { name:user.name, email:user.email, role:'expert' };
      setDbUser(data);
      setProfileForm({ rate:data.rate||'', experience:data.experience||'', specialty:data.specialty||'', bio:data.bio||'', phone:data.phone||'' });
    });
    getExpertBookings(uid).then(b=>{ setBookings(b); setLoading(false); });
  },[user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    const uid = user.uid || user.email;
    await setDoc(doc(db,'users',uid), { ...profileForm, rate:parseFloat(profileForm.rate)||0, experience:parseInt(profileForm.experience)||0, updatedAt:serverTimestamp() }, { merge:true });
    setSaving(false); setSavedOk(true);
    setTimeout(()=>setSavedOk(false),3000);
  };

  const handleStatusUpdate = async (bookingId, status) => {
    await updateBookingStatus(bookingId, status);
    setBookings(bs=>bs.map(b=>b.id===bookingId?{...b,status}:b));

    if (status === 'completed') {
      const uid = user.uid || user.email;
      await updateGhostProgress(uid);
      // Refresh dbUser — use static imports (already imported at top of file)
      const snap = await getDoc(doc(db,'users',uid));
      if (snap.exists()) setDbUser(snap.data());

      // Send review request to customer
      const booking = bookings.find(b=>b.id===bookingId);
      if (booking?.customerEmail) {
        await sendReviewRequestEmail(booking.customerEmail, booking.customerName||'there', {
          expertName: user.name,
          sessionId: bookingId,
        });
      }
    }
  };

  const initials = (user?.name||'E').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const completed = bookings.filter(b=>b.status==='completed').length;
  const upcoming  = bookings.filter(b=>b.status==='confirmed').length;
  const earnings  = bookings.filter(b=>b.status==='completed').reduce((s,b)=>s+(parseFloat(b.amount||0)*.97),0).toFixed(0);
  const ghostSessions = dbUser?.ghostSessions || 0;
  const ghostPct = Math.min((ghostSessions/375)*100,100).toFixed(0);
  const isApproved = dbUser?.status==='active';
  const isPending  = dbUser?.status==='pending'||!dbUser?.status;

  const Sidebar = () => (
    <div style={{ width:'220px',flexShrink:0,background:'rgba(7,5,15,0.98)',borderRight:'1px solid rgba(255,255,255,0.05)',display:'flex',flexDirection:'column',height:'100vh',position:'sticky',top:0 }}>
      <div style={{ padding:'24px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',letterSpacing:'2.5px',color:'var(--t1)',lineHeight:1 }}>MINDRENT</div>
        <div style={{ fontFamily:'var(--f-mono)',fontSize:'7px',letterSpacing:'2.5px',color:'var(--gold)',marginTop:'2px',opacity:.7 }}>EXPERT PORTAL</div>
      </div>
      <div style={{ padding:'18px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:'10px' }}>
          <div style={{ width:'36px',height:'36px',borderRadius:'8px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
            <span style={{ fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',color:'#fff' }}>{initials}</span>
          </div>
          <div>
            <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)',letterSpacing:'.3px' }}>{user?.name?.split(' ')[0]}</div>
            <div style={{ display:'flex',alignItems:'center',gap:'5px',marginTop:'2px' }}>
              <div style={{ width:'5px',height:'5px',borderRadius:'50%',background:isApproved?'#10B981':'#FCD34D',boxShadow:isApproved?'0 0 6px rgba(16,185,129,.7)':'0 0 6px rgba(252,211,77,.7)' }}/>
              <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:isApproved?'#10B981':'#FCD34D',letterSpacing:'1px' }}>{isApproved?'ACTIVE':'PENDING'}</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ flex:1,padding:'12px 10px',overflowY:'auto' }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>{setTab(t.id);setSidebarOpen(false);}}
            style={{ width:'100%',display:'flex',alignItems:'center',gap:'10px',padding:'10px 12px',borderRadius:'8px',border:'none',background:tab===t.id?'rgba(201,168,76,0.1)':'transparent',color:tab===t.id?'var(--gold)':'var(--t3)',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:tab===t.id?'700':'500',letterSpacing:'1px',cursor:'pointer',marginBottom:'3px',transition:'all .2s',textAlign:'left' }}>
            <Icon name={t.icon} size={14} color={tab===t.id?'var(--gold)':'var(--t3)'}/>
            {t.label.toUpperCase()}
          </button>
        ))}
      </div>
      <div style={{ padding:'12px 10px',borderTop:'1px solid rgba(255,255,255,0.05)' }}>
        <button onClick={()=>{logout();nav('/');}} style={{ width:'100%',background:'transparent',color:'var(--t3)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'8px',padding:'9px',fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'1px',cursor:'pointer' }}>SIGN OUT</button>
      </div>
    </div>
  );

  return (
    <div style={{ display:'flex',minHeight:'100vh',background:'var(--void)' }}>
      {!isMobile && <Sidebar/>}
      {isMobile && sidebarOpen && (
        <>
          <div onClick={()=>setSidebarOpen(false)} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:200 }}/>
          <div style={{ position:'fixed',top:0,left:0,bottom:0,zIndex:201,width:'240px' }}><Sidebar/></div>
        </>
      )}

      <div style={{ flex:1,overflowY:'auto',maxHeight:'100vh' }}>
        {isMobile && (
          <div style={{ background:'rgba(7,5,15,0.98)',borderBottom:'1px solid rgba(255,255,255,0.05)',padding:'14px 20px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100 }}>
            <div style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'700',letterSpacing:'2px',color:'var(--t1)' }}>MINDRENT</div>
            <button onClick={()=>setSidebarOpen(true)} style={{ background:'none',border:'none',cursor:'pointer',color:'var(--t2)',display:'flex',flexDirection:'column',gap:'4px',padding:'4px' }}>
              {[0,1,2].map(i=><span key={i} style={{ display:'block',width:'20px',height:'1.5px',background:'currentColor',borderRadius:'1px' }}/>)}
            </button>
          </div>
        )}

        <div style={{ padding:isMobile?'24px 16px':'40px 48px', maxWidth:'1000px' }}>

          {/* Pending banner */}
          {isPending && (
            <div style={{ background:'rgba(234,179,8,0.07)',border:'1px solid rgba(234,179,8,0.2)',borderRadius:'10px',padding:'16px 20px',marginBottom:'24px',display:'flex',alignItems:'center',gap:'12px' }}>
              <Icon name="bolt" size={16} color="#FCD34D"/>
              <div>
                <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'700',letterSpacing:'1px',color:'#FCD34D',marginBottom:'2px' }}>ACCOUNT PENDING REVIEW</div>
                <div style={{ fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t2)' }}>Our team is reviewing your profile. You'll be notified once approved — usually within 24 hours.</div>
              </div>
            </div>
          )}

          {/* ── OVERVIEW ── */}
          {tab==='overview' && (
            <>
              <div style={{ marginBottom:'32px' }}>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'8px' }}>EXPERT DASHBOARD_</div>
                <h1 style={{ fontFamily:'var(--f-head)',fontSize:isMobile?'26px':'36px',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',marginBottom:'6px' }}>
                  Welcome, {user?.name?.split(' ')[0]}.
                </h1>
                <p style={{ fontFamily:'var(--f-body)',fontSize:'15px',color:'var(--t2)' }}>Your expert dashboard overview.</p>
              </div>

              <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:'12px',marginBottom:'32px' }}>
                <StatCard icon="calendar" label="Upcoming"  value={upcoming}  color="#3B82F6" sub="CONFIRMED"/>
                <StatCard icon="check"    label="Completed" value={completed}  color="#10B981" sub="SESSIONS"/>
                <StatCard icon="coin"     label="Earned"    value={`$${earnings}`} color="var(--gold)" sub="97% COMMISSION"/>
                <StatCard icon="brain"    label="Ghost"     value={`${ghostPct}%`} color="var(--purple2)" sub="TO ACTIVATION"/>
              </div>

              {/* Ghost progress */}
              <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(123,63,190,0.2)',borderRadius:'12px',padding:'24px',position:'relative',overflow:'hidden',marginBottom:'16px' }}>
                <CircuitLines opacity={.06}/>
                <div style={{ position:'relative',zIndex:1 }}>
                  <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'12px' }}>
                    <div>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--purple3)',letterSpacing:'3px',marginBottom:'4px',opacity:.8 }}>GHOST SYSTEM_</div>
                      <div style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',color:'var(--t1)' }}>Your Digital Twin Progress</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontFamily:'var(--f-head)',fontSize:'20px',fontWeight:'700',color:'var(--gold)' }}>{ghostSessions} / 375</div>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1px' }}>SESSIONS</div>
                    </div>
                  </div>
                  <div style={{ height:'6px',background:'rgba(255,255,255,0.06)',borderRadius:'3px',overflow:'hidden',marginBottom:'10px' }}>
                    <div style={{ height:'100%',width:`${ghostPct}%`,background:'linear-gradient(90deg,var(--gold),var(--purple2))',borderRadius:'3px',transition:'width 1s ease',boxShadow:'0 0 12px rgba(201,168,76,0.4)' }}/>
                  </div>
                  <div style={{ fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t2)' }}>
                    {375-ghostSessions > 0
                      ? `${375-ghostSessions} more sessions until your Ghost activates and starts earning for you 24/7.`
                      : 'Your Ghost is active! It earns for you every day.'}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── SESSIONS ── */}
          {tab==='bookings' && (
            <>
              <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'28px',flexWrap:'wrap',gap:'12px' }}>
                <div>
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>SESSIONS_</div>
                  <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Your Sessions</h2>
                </div>
              </div>

              {loading ? (
                <div style={{ display:'flex',alignItems:'center',gap:'12px',padding:'40px',justifyContent:'center' }}>
                  <div style={{ width:'24px',height:'24px',border:'2px solid rgba(201,168,76,0.15)',borderTop:'2px solid var(--gold)',borderRadius:'50%',animation:'spinCW 1s linear infinite' }}/>
                  <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'3px' }}>LOADING</span>
                </div>
              ) : bookings.length===0 ? (
                <div style={{ textAlign:'center',padding:'80px 20px' }}>
                  <IconCircle name="calendar" size={56} iconSize={22} color="var(--t3)" bg="rgba(255,255,255,0.03)" border="rgba(255,255,255,0.07)" style={{ margin:'0 auto 16px' }}/>
                  <div style={{ fontFamily:'var(--f-head)',fontSize:'18px',fontWeight:'600',color:'var(--t2)',letterSpacing:'1px',marginBottom:'8px' }}>NO SESSIONS YET</div>
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'2px' }}>SESSIONS WILL APPEAR HERE ONCE BOOKED</div>
                </div>
              ) : (
                <div style={{ display:'flex',flexDirection:'column',gap:'10px' }}>
                  {bookings.map(b=>{
                    const st=STATUS_STYLE[b.status]||STATUS_STYLE.pending;
                    const typeIcon=b.sessionType==='video'?'video':b.sessionType==='voice'?'mic':'chat';
                    return (
                      <div key={b.id} style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'20px 24px',transition:'border-color .2s' }}
                        onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(201,168,76,0.2)'}
                        onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
                        <div style={{ display:'flex',alignItems:'flex-start',gap:'14px',flexWrap:'wrap' }}>
                          <IconCircle name={typeIcon} size={40} iconSize={16} color="var(--t3)" bg="rgba(255,255,255,0.04)" border="rgba(255,255,255,0.07)"/>
                          <div style={{ flex:1,minWidth:'150px' }}>
                            <div style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'600',color:'var(--t1)',letterSpacing:'.3px' }}>{b.customerName||'Customer'}</div>
                            <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1px',marginTop:'3px' }}>{b.date} · {b.time} · {b.duration}min</div>
                            {b.topic && <div style={{ fontFamily:'var(--f-body)',fontSize:'12px',color:'var(--t3)',marginTop:'6px',fontStyle:'italic' }}>"{b.topic}"</div>}
                          </div>
                        <div style={{ display:'flex',alignItems:'center',gap:'10px',flexWrap:'wrap' }}>
                            <span style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',color:'var(--gold)' }}>${(parseFloat(b.amount||0)*.97).toFixed(2)}</span>
                            <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',letterSpacing:'1.5px',padding:'4px 12px',borderRadius:'100px',background:st.bg,color:st.color }}>{st.label.toUpperCase()}</span>
                            {b.status==='confirmed' && b.roomUrl && (
                              <a href={b.roomUrl} target="_blank" rel="noopener noreferrer"
                                style={{ display:'inline-flex',alignItems:'center',gap:'7px',background:'linear-gradient(135deg,#3B82F6,#6366F1)',color:'#fff',borderRadius:'8px',padding:'8px 16px',fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'700',letterSpacing:'1.5px',textDecoration:'none',boxShadow:'0 2px 12px rgba(59,130,246,0.35)',transition:'transform .2s' }}
                                onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
                                onMouseLeave={e=>e.currentTarget.style.transform='none'}>
                                <Icon name="video" size={12} color="#fff"/> JOIN
                              </a>
                            )}
                          </div>
                        </div>
                        {b.status==='confirmed' && (
                          <div style={{ display:'flex',gap:'8px',marginTop:'14px',paddingTop:'14px',borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                            <button onClick={()=>handleStatusUpdate(b.id,'completed')} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'700',letterSpacing:'1.5px',color:'#fff',background:'rgba(16,185,129,0.15)',border:'1px solid rgba(16,185,129,0.3)',padding:'8px 18px',borderRadius:'7px',cursor:'pointer',transition:'all .2s' }}
                              onMouseEnter={e=>{e.currentTarget.style.background='rgba(16,185,129,0.25)';}}
                              onMouseLeave={e=>{e.currentTarget.style.background='rgba(16,185,129,0.15)';}}>
                              MARK COMPLETE
                            </button>
                            <button onClick={()=>handleStatusUpdate(b.id,'cancelled')} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'600',letterSpacing:'1.5px',color:'#FCA5A5',background:'transparent',border:'1px solid rgba(220,38,38,0.2)',padding:'8px 18px',borderRadius:'7px',cursor:'pointer' }}>
                              CANCEL
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ── PROFILE ── */}
          {tab==='profile' && (
            <>
              <div style={{ marginBottom:'28px' }}>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>YOUR PROFILE_</div>
                <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Expert Profile</h2>
                <p style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',marginTop:'6px' }}>This information is visible to customers who view your profile.</p>
              </div>
              <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'28px',maxWidth:'560px' }}>
                {[
                  { label:'SPECIALTY', key:'specialty', placeholder:'e.g. Cardiology, Corporate Law' },
                  { label:'HOURLY RATE (USD)', key:'rate', type:'number', placeholder:'e.g. 85' },
                  { label:'YEARS OF EXPERIENCE', key:'experience', type:'number', placeholder:'e.g. 10' },
                  { label:'PHONE NUMBER', key:'phone', type:'tel', placeholder:'+94 77 123 4567' },
                ].map(f=>(
                  <div key={f.key} style={{ marginBottom:'16px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)',marginBottom:'8px' }}>{f.label}</div>
                    <input type={f.type||'text'} placeholder={f.placeholder} value={profileForm[f.key]}
                      onChange={e=>setProfileForm(p=>({...p,[f.key]:e.target.value}))}
                      style={{ width:'100%',padding:'12px 14px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t1)',outline:'none',boxSizing:'border-box' }}/>
                  </div>
                ))}
                <div style={{ marginBottom:'20px' }}>
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)',marginBottom:'8px' }}>BIO</div>
                  <textarea rows={4} placeholder="Describe your expertise and qualifications..." value={profileForm.bio}
                    onChange={e=>setProfileForm(p=>({...p,bio:e.target.value}))}
                    style={{ width:'100%',padding:'12px 14px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t1)',outline:'none',resize:'vertical',boxSizing:'border-box' }}/>
                </div>
                <div style={{ display:'flex',alignItems:'center',gap:'12px' }}>
                  <button onClick={handleSaveProfile} disabled={saving} style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'12px 28px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',cursor:saving?'not-allowed':'pointer',opacity:saving?.7:1 }}>
                    {saving?'SAVING...':'SAVE PROFILE'}
                  </button>
                  {savedOk && <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'#10B981',letterSpacing:'2px' }}>SAVED</span>}
                </div>
              </div>
            </>
          )}

          {/* ── GHOST ── */}
          {tab==='ghost' && (
            <>
              <div style={{ marginBottom:'28px' }}>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--purple3)',letterSpacing:'3px',marginBottom:'6px',opacity:.8 }}>GHOST SYSTEM_</div>
                <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Your Digital Twin</h2>
              </div>
              <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(123,63,190,0.2)',borderRadius:'12px',padding:'32px',position:'relative',overflow:'hidden',marginBottom:'16px' }}>
                <CircuitLines opacity={.07}/>
                <RadialGlow color="rgba(123,63,190,0.12)" size="60%" top="50%" left="70%"/>
                <div style={{ position:'relative',zIndex:1 }}>
                  <div style={{ display:'flex',alignItems:'center',gap:'16px',marginBottom:'24px' }}>
                    <IconCircle name="brain" size={52} iconSize={22} color="var(--purple2)" bg="rgba(123,63,190,0.12)" border="rgba(123,63,190,0.25)" animated/>
                    <div>
                      <div style={{ fontFamily:'var(--f-head)',fontSize:'20px',fontWeight:'700',color:'var(--t1)',marginBottom:'4px' }}>Ghost Activation Progress</div>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px' }}>{375-ghostSessions>0?`${375-ghostSessions} SESSIONS REMAINING`:'GHOST ACTIVE'}</div>
                    </div>
                  </div>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'10px' }}>
                    <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'1.5px' }}>PROGRESS</span>
                    <span style={{ fontFamily:'var(--f-head)',fontSize:'22px',fontWeight:'700',color:'var(--gold)' }}>{ghostSessions} / 375</span>
                  </div>
                  <div style={{ height:'8px',background:'rgba(255,255,255,0.06)',borderRadius:'4px',overflow:'hidden',marginBottom:'24px' }}>
                    <div style={{ height:'100%',width:`${ghostPct}%`,background:'linear-gradient(90deg,var(--gold),var(--purple2))',borderRadius:'4px',transition:'width 1s ease',boxShadow:'0 0 16px rgba(201,168,76,0.5)' }}/>
                  </div>
                  <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px' }}>
                    {[
                      { icon:'brain',   color:'#3B82F6',       n:'01', title:'AI Learns You',  body:'Every session builds your domain model.' },
                      { icon:'user',    color:'var(--purple2)', n:'02', title:'Ghost Activates',body:'375 sessions triggers your digital twin.' },
                      { icon:'coin',    color:'var(--gold)',    n:'03', title:'Passive Income', body:'Ghost earns at your rate, 24/7.' },
                      { icon:'infinity',color:'var(--t2)',      n:'04', title:'Immortality',    body:'Your expertise is permanently preserved.' },
                    ].map(p=>(
                      <div key={p.n} style={{ background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:'10px',padding:'16px',position:'relative',overflow:'hidden',transition:'border-color .2s' }}
                        onMouseEnter={e=>{e.currentTarget.style.borderColor=`${p.color}30`;}}
                        onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.06)';}}>
                        <div style={{ position:'absolute',top:0,left:0,right:0,height:'1.5px',background:`linear-gradient(90deg,${p.color},transparent)` }}/>
                        <IconCircle name={p.icon} size={34} iconSize={14} color={p.color} bg={`${p.color}12`} border={`${p.color}20`} style={{ marginBottom:'10px' }}/>
                        <div style={{ fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',color:'var(--t1)',marginBottom:'5px' }}>{p.title}</div>
                        <div style={{ fontFamily:'var(--f-body)',fontSize:'11px',color:'var(--t3)',lineHeight:'1.65' }}>{p.body}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
