import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db, getCustomerBookings } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Icon, IconCircle } from '../../components/Icons';
// dailyService imported only when joining rooms via roomUrl links
import { DotMatrix, StarField, RadialGlow } from '../../components/Backgrounds';

const TABS = [
  { id:'overview',  icon:'chart',    label:'Overview' },
  { id:'bookings',  icon:'calendar', label:'My Sessions' },
  { id:'account',   icon:'user',     label:'Account' },
];

const STATUS_STYLE = {
  confirmed:  { bg:'rgba(59,130,246,0.1)',  color:'#93C5FD', label:'Confirmed' },
  completed:  { bg:'rgba(16,185,129,0.1)',  color:'#6EE7B7', label:'Completed' },
  cancelled:  { bg:'rgba(220,38,38,0.1)',   color:'#FCA5A5', label:'Cancelled' },
  pending:    { bg:'rgba(234,179,8,0.1)',   color:'#FCD34D', label:'Pending' },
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

export default function CustomerDashboard() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [tab, setTab]         = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [dbUser, setDbUser]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);

  useEffect(() => { const h=()=>setIsMobile(window.innerWidth<=900); window.addEventListener('resize',h); return()=>window.removeEventListener('resize',h); },[]);

  useEffect(() => {
    if (!user) { nav('/auth'); return; }
    const uid = user.uid || user.email;
    getDoc(doc(db,'users',uid)).then(snap=>{
      if (snap.exists()) setDbUser(snap.data());
      else setDbUser({ name:user.name, email:user.email, role:'customer' });
    });
    getCustomerBookings(uid).then(b=>{ setBookings(b); setLoading(false); });
  },[user]);

  const initials = (user?.name||'U').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const upcoming = bookings.filter(b=>b.status==='confirmed').length;
  const completed = bookings.filter(b=>b.status==='completed').length;
  const totalSpent = bookings.filter(b=>b.status==='completed').reduce((s,b)=>s+parseFloat(b.amount||0),0).toFixed(0);

  const Sidebar = () => (
    <div style={{ width:'220px',flexShrink:0,background:'rgba(7,5,15,0.98)',borderRight:'1px solid rgba(255,255,255,0.05)',display:'flex',flexDirection:'column',height:'100vh',position:'sticky',top:0 }}>
      {/* Logo */}
      <div style={{ padding:'24px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',letterSpacing:'2.5px',color:'var(--t1)',lineHeight:1 }}>MINDRENT</div>
        <div style={{ fontFamily:'var(--f-mono)',fontSize:'7px',letterSpacing:'2.5px',color:'var(--gold)',marginTop:'2px',opacity:.7 }}>CUSTOMER PORTAL</div>
      </div>
      {/* User */}
      <div style={{ padding:'18px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:'10px' }}>
          <div style={{ width:'36px',height:'36px',borderRadius:'8px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
            <span style={{ fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',color:'#fff' }}>{initials}</span>
          </div>
          <div>
            <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)',letterSpacing:'.3px' }}>{user?.name?.split(' ')[0]}</div>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'1px',marginTop:'1px' }}>CUSTOMER</div>
          </div>
        </div>
      </div>
      {/* Nav */}
      <div style={{ flex:1,padding:'12px 10px',overflowY:'auto' }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>{setTab(t.id);setSidebarOpen(false);}}
            style={{ width:'100%',display:'flex',alignItems:'center',gap:'10px',padding:'10px 12px',borderRadius:'8px',border:'none',background:tab===t.id?'rgba(201,168,76,0.1)':'transparent',color:tab===t.id?'var(--gold)':'var(--t3)',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:tab===t.id?'700':'500',letterSpacing:'1px',cursor:'pointer',marginBottom:'3px',transition:'all .2s',textAlign:'left' }}>
            <Icon name={t.icon} size={14} color={tab===t.id?'var(--gold)':'var(--t3)'}/>
            {t.label.toUpperCase()}
          </button>
        ))}
      </div>
      {/* Actions */}
      <div style={{ padding:'12px 10px',borderTop:'1px solid rgba(255,255,255,0.05)' }}>
        <button onClick={()=>nav('/experts')} style={{ width:'100%',background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'11px',fontFamily:'var(--f-head)',fontSize:'10px',fontWeight:'700',letterSpacing:'1.5px',cursor:'pointer',marginBottom:'6px' }}>BOOK SESSION</button>
        <button onClick={()=>{logout();nav('/');}} style={{ width:'100%',background:'transparent',color:'var(--t3)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'8px',padding:'9px',fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'1px',cursor:'pointer' }}>SIGN OUT</button>
      </div>
    </div>
  );

  return (
    <div style={{ display:'flex',minHeight:'100vh',background:'var(--void)',fontFamily:'var(--f-body)' }}>
      {!isMobile && <Sidebar/>}

      {/* Mobile sidebar overlay */}
      {isMobile && sidebarOpen && (
        <>
          <div onClick={()=>setSidebarOpen(false)} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:200 }}/>
          <div style={{ position:'fixed',top:0,left:0,bottom:0,zIndex:201,width:'240px' }}><Sidebar/></div>
        </>
      )}

      {/* Main */}
      <div style={{ flex:1,overflowY:'auto',maxHeight:'100vh' }}>
        {/* Mobile topbar */}
        {isMobile && (
          <div style={{ background:'rgba(7,5,15,0.98)',borderBottom:'1px solid rgba(255,255,255,0.05)',padding:'14px 20px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100 }}>
            <div style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'700',letterSpacing:'2px',color:'var(--t1)' }}>MINDRENT</div>
            <button onClick={()=>setSidebarOpen(true)} style={{ background:'none',border:'none',cursor:'pointer',color:'var(--t2)',display:'flex',flexDirection:'column',gap:'4px',padding:'4px' }}>
              {[0,1,2].map(i=><span key={i} style={{ display:'block',width:'20px',height:'1.5px',background:'currentColor',borderRadius:'1px' }}/>)}
            </button>
          </div>
        )}

        <div style={{ padding:isMobile?'24px 16px':'40px 48px', maxWidth:'1000px' }}>

          {/* ── OVERVIEW ── */}
          {tab==='overview' && (
            <>
              <div style={{ marginBottom:'36px' }}>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'8px' }}>WELCOME BACK_</div>
                <h1 style={{ fontFamily:'var(--f-head)',fontSize:isMobile?'26px':'36px',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',marginBottom:'6px' }}>
                  Hello, {user?.name?.split(' ')[0] || 'there'}.
                </h1>
                <p style={{ fontFamily:'var(--f-body)',fontSize:'15px',color:'var(--t2)' }}>Ready to connect with an expert?</p>
              </div>

              <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(3,1fr)',gap:'12px',marginBottom:'36px' }}>
                <StatCard icon="calendar" label="Upcoming"  value={upcoming}  color="#3B82F6" sub="CONFIRMED SESSIONS"/>
                <StatCard icon="check"    label="Completed" value={completed}  color="#10B981" sub="SESSIONS DONE"/>
                <StatCard icon="coin"     label="Spent"     value={`$${totalSpent}`} color="var(--gold)" sub="TOTAL INVESTED"/>
              </div>

              {/* CTA */}
              <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(201,168,76,0.15)',borderRadius:'14px',padding:'32px',position:'relative',overflow:'hidden' }}>
                <StarField style={{ opacity:.4 }}/>
                <RadialGlow color="rgba(123,63,190,0.15)" size="60%" top="50%" left="70%"/>
                <div style={{ position:'relative',zIndex:1 }}>
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'3px',marginBottom:'10px',opacity:.8 }}>NEED HELP?_</div>
                  <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',marginBottom:'8px' }}>
                    Connect With a <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent' }}>Specialist Today</span>
                  </h2>
                  <p style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',marginBottom:'20px' }}>1,840+ verified experts available across 15+ specialties.</p>
                  <button onClick={()=>nav('/experts')} style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'12px 28px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer',boxShadow:'0 4px 20px rgba(201,168,76,0.25)' }}>FIND AN EXPERT</button>
                </div>
              </div>
            </>
          )}

          {/* ── BOOKINGS ── */}
          {tab==='bookings' && (
            <>
              <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'28px',flexWrap:'wrap',gap:'12px' }}>
                <div>
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>MY SESSIONS_</div>
                  <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Session History</h2>
                </div>
                <button onClick={()=>nav('/experts')} style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'11px 24px',fontFamily:'var(--f-head)',fontSize:'10px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer' }}>BOOK NEW</button>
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
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'2px',marginBottom:'24px' }}>BOOK YOUR FIRST SESSION</div>
                  <button onClick={()=>nav('/experts')} style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'12px 28px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer' }}>FIND AN EXPERT</button>
                </div>
              ) : (
                <div style={{ display:'flex',flexDirection:'column',gap:'10px' }}>
                  {bookings.map(b=>{
                    const st = STATUS_STYLE[b.status]||STATUS_STYLE.pending;
                    const typeIcon = b.sessionType==='video'?'video':b.sessionType==='voice'?'mic':'chat';
                    return (
                      <div key={b.id} style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'20px 24px',display:'flex',alignItems:'center',gap:'16px',flexWrap:'wrap',transition:'border-color .2s' }}
                        onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(201,168,76,0.2)'}
                        onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
                        <IconCircle name={typeIcon} size={40} iconSize={16} color="var(--t3)" bg="rgba(255,255,255,0.04)" border="rgba(255,255,255,0.07)"/>
                        <div style={{ flex:1,minWidth:'150px' }}>
                          <div style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'600',color:'var(--t1)',letterSpacing:'.3px' }}>{b.expertName||'Expert'}</div>
                          <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'1px',marginTop:'2px',opacity:.8 }}>{b.expertSpecialty||b.specialty||'—'}</div>
                          <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1px',marginTop:'3px' }}>{b.date} · {b.time} · {b.duration}min</div>
                        </div>
                        <div style={{ display:'flex',alignItems:'center',gap:'12px',flexWrap:'wrap' }}>
                          <span style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',color:'var(--gold)' }}>${b.amount||'—'}</span>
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
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ── ACCOUNT ── */}
          {tab==='account' && (
            <>
              <div style={{ marginBottom:'28px' }}>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>ACCOUNT_</div>
                <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Your Profile</h2>
              </div>
              <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'28px',maxWidth:'500px' }}>
                <div style={{ display:'flex',alignItems:'center',gap:'16px',marginBottom:'28px',paddingBottom:'24px',borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ width:'56px',height:'56px',borderRadius:'12px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center' }}>
                    <span style={{ fontFamily:'var(--f-head)',fontSize:'18px',fontWeight:'700',color:'#fff' }}>{initials}</span>
                  </div>
                  <div>
                    <div style={{ fontFamily:'var(--f-head)',fontSize:'18px',fontWeight:'700',color:'var(--t1)',letterSpacing:'.5px' }}>{user?.name}</div>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'2px',marginTop:'2px',opacity:.8 }}>CUSTOMER ACCOUNT</div>
                  </div>
                </div>
                {[
                  { label:'EMAIL',    val:user?.email },
                  { label:'ROLE',     val:'Customer' },
                  { label:'STATUS',   val:'Active', color:'#10B981' },
                  { label:'SESSIONS', val:`${bookings.length} total` },
                ].map(r=>(
                  <div key={r.label} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0',borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)' }}>{r.label}</span>
                    <span style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:r.color||'var(--t1)',fontWeight:'500' }}>{r.val}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
