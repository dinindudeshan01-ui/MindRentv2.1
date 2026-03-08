import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { collection, getDocs, doc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { sendExpertApprovedEmail, sendExpertRejectedEmail } from '../../services/emailService';
import { Icon, IconCircle } from '../../components/Icons';
import { DotMatrix } from '../../components/Backgrounds';

const TABS = [
  { id:'overview',  icon:'chart',    label:'Overview' },
  { id:'pending',   icon:'bolt',     label:'Pending' },
  { id:'experts',   icon:'brain',    label:'Experts' },
  { id:'users',     icon:'user',     label:'All Users' },
  { id:'sessions',  icon:'calendar', label:'Sessions' },
];

const STATUS_STYLE = {
  active:   { bg:'rgba(16,185,129,0.1)', color:'#6EE7B7',  label:'Active' },
  pending:  { bg:'rgba(234,179,8,0.1)',  color:'#FCD34D',  label:'Pending' },
  rejected: { bg:'rgba(220,38,38,0.1)', color:'#FCA5A5',  label:'Rejected' },
  banned:   { bg:'rgba(100,100,100,0.1)',color:'rgba(255,255,255,0.3)',label:'Banned' },
  confirmed:{ bg:'rgba(59,130,246,0.1)',color:'#93C5FD',  label:'Confirmed' },
  completed:{ bg:'rgba(16,185,129,0.1)',color:'#6EE7B7',  label:'Completed' },
};

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'22px',position:'relative',overflow:'hidden' }}>
      <div style={{ position:'absolute',top:0,left:0,right:0,height:'2px',background:`linear-gradient(90deg,${color},transparent)` }}/>
      <DotMatrix color="rgba(255,255,255,0.04)" spacing={22}/>
      <div style={{ position:'relative',zIndex:1,display:'flex',alignItems:'center',gap:'14px' }}>
        <IconCircle name={icon} size={40} iconSize={17} color={color} bg={`${color}12`} border={`${color}20`}/>
        <div>
          <div style={{ fontFamily:'var(--f-head)',fontSize:'28px',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',lineHeight:1 }}>{value}</div>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)',marginTop:'3px' }}>{label.toUpperCase()}</div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [tab, setTab]       = useState('overview');
  const [users, setUsers]   = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [busy, setBusy]     = useState(null);
  const [toast, setToast]   = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);

  useEffect(() => { const h=()=>setIsMobile(window.innerWidth<=900); window.addEventListener('resize',h); return()=>window.removeEventListener('resize',h); },[]);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(''),3500); };

  useEffect(()=>{
    if (!user) { nav('/auth'); return; }
    Promise.all([
      getDocs(query(collection(db,'users'),orderBy('createdAt','desc'))).then(s=>s.docs.map(d=>({id:d.id,...d.data()}))),
      getDocs(query(collection(db,'bookings'),orderBy('createdAt','desc'))).then(s=>s.docs.map(d=>({id:d.id,...d.data()}))),
    ]).then(([u,b])=>{ setUsers(u); setSessions(b); setLoading(false); });
  },[user]);

  const setStatus = async (userId, status, successMsg) => {
    setBusy(userId);
    await updateDoc(doc(db,'users',userId), { status, updatedAt:serverTimestamp() });
    const target = users.find(u=>u.id===userId);
    if (status==='active'&&target?.role==='expert') await sendExpertApprovedEmail(target.email, target.name||'Expert');
    if (status==='rejected'&&target?.role==='expert') await sendExpertRejectedEmail(target.email, target.name||'Expert','Your profile did not meet our current requirements.');
    setUsers(us=>us.map(u=>u.id===userId?{...u,status}:u));
    setBusy(null); showToast(successMsg);
  };

  const experts   = users.filter(u=>u.role==='expert');
  const customers = users.filter(u=>u.role==='customer');
  const pending   = experts.filter(e=>e.status==='pending'||!e.status);
  const banned    = users.filter(u=>u.status==='banned');
  const totalRevenue = sessions.filter(s=>s.status==='completed').reduce((a,s)=>a+parseFloat(s.amount||0),0).toFixed(0);

  const Sidebar = () => (
    <div style={{ width:'220px',flexShrink:0,background:'rgba(7,5,15,0.98)',borderRight:'1px solid rgba(255,255,255,0.05)',display:'flex',flexDirection:'column',height:'100vh',position:'sticky',top:0 }}>
      <div style={{ padding:'24px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',letterSpacing:'2.5px',color:'var(--t1)',lineHeight:1 }}>MINDRENT</div>
        <div style={{ fontFamily:'var(--f-mono)',fontSize:'7px',letterSpacing:'2.5px',color:'#EF4444',marginTop:'2px',opacity:.8 }}>ADMIN CONSOLE</div>
      </div>
      <div style={{ padding:'18px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:'10px' }}>
          <div style={{ width:'36px',height:'36px',borderRadius:'8px',background:'linear-gradient(135deg,#EF4444,#9333EA)',display:'flex',alignItems:'center',justifyContent:'center' }}>
            <Icon name="shield" size={16} color="#fff"/>
          </div>
          <div>
            <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)' }}>Admin</div>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'#EF4444',letterSpacing:'1px' }}>FULL ACCESS</div>
          </div>
        </div>
      </div>
      <div style={{ flex:1,padding:'12px 10px',overflowY:'auto' }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>{setTab(t.id);setSidebarOpen(false);}}
            style={{ width:'100%',display:'flex',alignItems:'center',gap:'10px',padding:'10px 12px',borderRadius:'8px',border:'none',background:tab===t.id?'rgba(239,68,68,0.1)':'transparent',color:tab===t.id?'#FCA5A5':'var(--t3)',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:tab===t.id?'700':'500',letterSpacing:'1px',cursor:'pointer',marginBottom:'3px',transition:'all .2s',textAlign:'left',position:'relative' }}>
            <Icon name={t.icon} size={14} color={tab===t.id?'#FCA5A5':'var(--t3)'}/>
            {t.label.toUpperCase()}
            {t.id==='pending'&&pending.length>0 && <span style={{ position:'absolute',right:'10px',background:'#EF4444',color:'#fff',fontFamily:'var(--f-mono)',fontSize:'8px',fontWeight:'700',padding:'1px 7px',borderRadius:'100px',minWidth:'18px',textAlign:'center' }}>{pending.length}</span>}
          </button>
        ))}
      </div>
      <div style={{ padding:'12px 10px',borderTop:'1px solid rgba(255,255,255,0.05)' }}>
        <button onClick={()=>{logout();nav('/');}} style={{ width:'100%',background:'transparent',color:'var(--t3)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'8px',padding:'9px',fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'1px',cursor:'pointer' }}>SIGN OUT</button>
      </div>
    </div>
  );

  const UserRow = ({ u, showActions=true }) => {
    const st = STATUS_STYLE[u.status||'pending']||STATUS_STYLE.pending;
    return (
      <div style={{ display:'flex',alignItems:'center',gap:'12px',padding:'14px 16px',background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:'10px',marginBottom:'8px',flexWrap:'wrap',transition:'border-color .2s' }}
        onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.12)'}
        onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.06)'}>
        <div style={{ width:'36px',height:'36px',borderRadius:'8px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
          <span style={{ fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',color:'#fff' }}>{(u.name||'U')[0].toUpperCase()}</span>
        </div>
        <div style={{ flex:1,minWidth:'120px' }}>
          <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)',letterSpacing:'.3px' }}>{u.name||'Unknown'}</div>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'1px',marginTop:'1px' }}>{u.email}</div>
        </div>
        <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',letterSpacing:'1px',padding:'3px 10px',borderRadius:'100px',background:`rgba(201,168,76,0.08)`,color:'var(--gold)',border:'1px solid rgba(201,168,76,0.18)',flexShrink:0 }}>{u.role?.toUpperCase()||'USER'}</span>
        <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',letterSpacing:'1px',padding:'3px 10px',borderRadius:'100px',background:st.bg,color:st.color,flexShrink:0 }}>{st.label.toUpperCase()}</span>
        {showActions && (
          <div style={{ display:'flex',gap:'6px',flexShrink:0 }}>
            {(u.status==='pending'||!u.status)&&u.role==='expert' && <>
              <button onClick={()=>setStatus(u.id,'active','Expert approved')} disabled={!!busy} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'700',letterSpacing:'1px',color:'#fff',background:'rgba(16,185,129,0.2)',border:'1px solid rgba(16,185,129,0.3)',padding:'6px 14px',borderRadius:'6px',cursor:'pointer',transition:'all .2s' }}
                onMouseEnter={e=>e.currentTarget.style.background='rgba(16,185,129,0.35)'}
                onMouseLeave={e=>e.currentTarget.style.background='rgba(16,185,129,0.2)'}>
                {busy===u.id?'...':'APPROVE'}
              </button>
              <button onClick={()=>setStatus(u.id,'rejected','Expert rejected')} disabled={!!busy} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'600',letterSpacing:'1px',color:'#FCA5A5',background:'transparent',border:'1px solid rgba(220,38,38,0.25)',padding:'6px 12px',borderRadius:'6px',cursor:'pointer' }}>
                REJECT
              </button>
            </>}
            {u.status==='active'&&u.role!=='admin' && <button onClick={()=>setStatus(u.id,'banned','User banned')} disabled={!!busy} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'600',letterSpacing:'1px',color:'#FCA5A5',background:'transparent',border:'1px solid rgba(220,38,38,0.2)',padding:'6px 12px',borderRadius:'6px',cursor:'pointer' }}>BAN</button>}
            {u.status==='banned' && <button onClick={()=>setStatus(u.id,'active','User unbanned')} disabled={!!busy} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'700',letterSpacing:'1px',color:'#fff',background:'rgba(16,185,129,0.2)',border:'1px solid rgba(16,185,129,0.3)',padding:'6px 14px',borderRadius:'6px',cursor:'pointer' }}>UNBAN</button>}
            {u.status==='rejected' && <button onClick={()=>setStatus(u.id,'pending','Moved to pending')} disabled={!!busy} style={{ fontFamily:'var(--f-head)',fontSize:'9px',fontWeight:'600',letterSpacing:'1px',color:'#FCD34D',background:'transparent',border:'1px solid rgba(234,179,8,0.25)',padding:'6px 12px',borderRadius:'6px',cursor:'pointer' }}>RE-REVIEW</button>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ display:'flex',minHeight:'100vh',background:'var(--void)' }}>
      {!isMobile && <Sidebar/>}
      {isMobile && sidebarOpen && (
        <>
          <div onClick={()=>setSidebarOpen(false)} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:200 }}/>
          <div style={{ position:'fixed',top:0,left:0,bottom:0,zIndex:201,width:'240px' }}><Sidebar/></div>
        </>
      )}

      {/* Toast */}
      {toast && <div style={{ position:'fixed',bottom:'24px',right:'24px',background:'rgba(16,185,129,0.15)',border:'1px solid rgba(16,185,129,0.3)',borderRadius:'8px',padding:'12px 20px',fontFamily:'var(--f-mono)',fontSize:'10px',color:'#6EE7B7',letterSpacing:'2px',zIndex:999,boxShadow:'0 8px 32px rgba(0,0,0,0.4)',animation:'fadeUp .3s ease' }}>{toast.toUpperCase()}</div>}

      <div style={{ flex:1,overflowY:'auto',maxHeight:'100vh' }}>
        {isMobile && (
          <div style={{ background:'rgba(7,5,15,0.98)',borderBottom:'1px solid rgba(255,255,255,0.05)',padding:'14px 20px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100 }}>
            <div style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'700',letterSpacing:'2px',color:'var(--t1)' }}>ADMIN</div>
            <button onClick={()=>setSidebarOpen(true)} style={{ background:'none',border:'none',cursor:'pointer',color:'var(--t2)',display:'flex',flexDirection:'column',gap:'4px',padding:'4px' }}>
              {[0,1,2].map(i=><span key={i} style={{ display:'block',width:'20px',height:'1.5px',background:'currentColor',borderRadius:'1px' }}/>)}
            </button>
          </div>
        )}

        <div style={{ padding:isMobile?'24px 16px':'40px 48px', maxWidth:'1100px' }}>

          {loading && <div style={{ display:'flex',alignItems:'center',gap:'12px',padding:'60px',justifyContent:'center' }}>
            <div style={{ width:'28px',height:'28px',border:'2px solid rgba(201,168,76,0.15)',borderTop:'2px solid var(--gold)',borderRadius:'50%',animation:'spinCW 1s linear infinite' }}/>
            <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'3px' }}>LOADING PLATFORM DATA</span>
          </div>}

          {!loading && (
            <>
              {/* ── OVERVIEW ── */}
              {tab==='overview' && (
                <>
                  <div style={{ marginBottom:'32px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>ADMIN CONSOLE_</div>
                    <h1 style={{ fontFamily:'var(--f-head)',fontSize:isMobile?'24px':'32px',fontWeight:'700',color:'var(--t1)' }}>Platform Overview</h1>
                  </div>
                  <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:'12px',marginBottom:'28px' }}>
                    <StatCard icon="user"     label="Total Users"    value={users.length}    color="var(--gold)"/>
                    <StatCard icon="brain"    label="Experts"        value={experts.length}  color="var(--purple2)"/>
                    <StatCard icon="bolt"     label="Pending"        value={pending.length}  color="#F59E0B"/>
                    <StatCard icon="coin"     label="Total Revenue"  value={`$${totalRevenue}`} color="#10B981"/>
                  </div>
                  <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:'12px' }}>
                    <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'24px' }}>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'16px' }}>PLATFORM STATS_</div>
                      {[
                        { label:'Customers',    val:customers.length },
                        { label:'Active Experts',val:experts.filter(e=>e.status==='active').length },
                        { label:'Pending Review',val:pending.length },
                        { label:'Banned Users',  val:banned.length },
                        { label:'Total Sessions',val:sessions.length },
                        { label:'Completed',     val:sessions.filter(s=>s.status==='completed').length },
                      ].map(r=>(
                        <div key={r.label} style={{ display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                          <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'1.5px' }}>{r.label.toUpperCase()}</span>
                          <span style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',color:'var(--t1)' }}>{r.val}</span>
                        </div>
                      ))}
                    </div>
                    {/* Pending quick-action */}
                    <div style={{ background:'rgba(13,10,31,0.7)',border:`1px solid ${pending.length>0?'rgba(234,179,8,0.2)':'rgba(255,255,255,0.07)'}`,borderRadius:'12px',padding:'24px' }}>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:pending.length>0?'#FCD34D':'var(--t3)',letterSpacing:'3px',marginBottom:'16px',opacity:.8 }}>PENDING APPROVALS_</div>
                      {pending.length===0
                        ? <div style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t3)',textAlign:'center',padding:'24px 0' }}>All caught up. No pending reviews.</div>
                        : pending.slice(0,3).map(u=><UserRow key={u.id} u={u}/>)
                      }
                      {pending.length>3 && <button onClick={()=>setTab('pending')} style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'2px',background:'none',border:'none',cursor:'pointer',marginTop:'8px' }}>VIEW ALL {pending.length} PENDING</button>}
                    </div>
                  </div>
                </>
              )}

              {/* ── PENDING ── */}
              {tab==='pending' && (
                <>
                  <div style={{ marginBottom:'28px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'#FCD34D',letterSpacing:'3px',marginBottom:'6px',opacity:.8 }}>PENDING APPROVALS_</div>
                    <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Expert Applications ({pending.length})</h2>
                  </div>
                  {pending.length===0
                    ? <div style={{ textAlign:'center',padding:'80px 20px' }}>
                        <IconCircle name="check" size={56} iconSize={22} color="#10B981" bg="rgba(16,185,129,0.08)" border="rgba(16,185,129,0.2)" style={{ margin:'0 auto 16px' }}/>
                        <div style={{ fontFamily:'var(--f-head)',fontSize:'18px',color:'var(--t2)',letterSpacing:'1px' }}>ALL APPLICATIONS REVIEWED</div>
                      </div>
                    : pending.map(u=><UserRow key={u.id} u={u}/>)
                  }
                </>
              )}

              {/* ── EXPERTS ── */}
              {tab==='experts' && (
                <>
                  <div style={{ marginBottom:'28px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>EXPERTS_</div>
                    <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>All Experts ({experts.length})</h2>
                  </div>
                  {experts.map(u=><UserRow key={u.id} u={u}/>)}
                </>
              )}

              {/* ── USERS ── */}
              {tab==='users' && (
                <>
                  <div style={{ marginBottom:'28px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>ALL USERS_</div>
                    <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>Users ({users.length})</h2>
                  </div>
                  {users.map(u=><UserRow key={u.id} u={u}/>)}
                </>
              )}

              {/* ── SESSIONS ── */}
              {tab==='sessions' && (
                <>
                  <div style={{ marginBottom:'28px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'3px',marginBottom:'6px' }}>SESSIONS_</div>
                    <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:'var(--t1)' }}>All Sessions ({sessions.length})</h2>
                  </div>
                  {sessions.length===0
                    ? <div style={{ textAlign:'center',padding:'80px 20px' }}>
                        <div style={{ fontFamily:'var(--f-head)',fontSize:'18px',color:'var(--t2)',letterSpacing:'1px' }}>NO SESSIONS YET</div>
                      </div>
                    : sessions.map(s=>{
                        const st=STATUS_STYLE[s.status]||STATUS_STYLE.confirmed;
                        return (
                          <div key={s.id} style={{ display:'flex',alignItems:'center',gap:'14px',padding:'14px 18px',background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',borderRadius:'10px',marginBottom:'8px',flexWrap:'wrap' }}>
                            <div style={{ flex:1,minWidth:'140px' }}>
                              <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)' }}>{s.expertName||'Expert'}</div>
                              <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1px',marginTop:'2px' }}>{s.customerName||'Customer'} · {s.date} {s.time}</div>
                            </div>
                            <div style={{ display:'flex',gap:'10px',alignItems:'center',flexWrap:'wrap' }}>
                              <span style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',color:'var(--gold)' }}>${s.amount||'—'}</span>
                              <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',letterSpacing:'1.5px',padding:'3px 10px',borderRadius:'100px',background:st.bg,color:st.color }}>{st.label.toUpperCase()}</span>
                            </div>
                          </div>
                        );
                      })
                  }
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
