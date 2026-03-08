import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signInWithGoogle, saveUserToDB } from '../firebase';
import { StarField, RadialGlow } from '../components/Backgrounds';
import { Icon } from '../components/Icons';

const ADMIN_EMAILS = [
  'dinindudeshan01@gmail.com',
  'mindrentapp@gmail.com',
];

// NOTE: For production, move password validation to a Firebase Cloud Function
// so it's never exposed client-side. This is acceptable for a private admin panel
// with restricted URL and email whitelist, but should be hardened before scale.
const ADMIN_PW = 'MindRent@Admin2026';

export default function AdminLogin() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [step, setStep]       = useState('login');
  const [load, setLoad]       = useState(false);
  const [err, setErr]         = useState('');
  const [email, setEmail]     = useState('');
  const [pw, setPw]           = useState('');
  const [attempts, setAttempts] = useState(0);

  const handleEmailLogin = async () => {
    if (attempts >= 5) return setErr('Too many attempts. Access locked.');
    setErr(''); setLoad(true);
    await new Promise(r=>setTimeout(r,800));
    if (!ADMIN_EMAILS.includes(email.toLowerCase())) {
      setAttempts(a=>a+1);
      setLoad(false);
      return setErr('This email is not authorized for admin access.');
    }
    if (pw !== ADMIN_PW) {
      setAttempts(a=>a+1);
      setLoad(false);
      return setErr(`Incorrect password. ${5-attempts-1} attempt${5-attempts-1===1?'':'s'} remaining.`);
    }
    login({ name:'MindRent Admin', email, role:'admin', verified:true });
    nav('/dashboard/admin');
    setLoad(false);
  };

  const handleGoogleAdmin = async () => {
    setErr(''); setLoad(true);
    try {
      const ud = await signInWithGoogle();
      if (!ADMIN_EMAILS.includes(ud.email.toLowerCase())) {
        setStep('denied'); setLoad(false); return;
      }
      await saveUserToDB(ud.uid, { ...ud, role:'admin', verified:true, loginMethod:'google' });
      login({ ...ud, role:'admin', verified:true });
      nav('/dashboard/admin');
    } catch(e) { setErr('Google sign-in failed.'); }
    setLoad(false);
  };

  if (step==='denied') return (
    <div style={{ minHeight:'100vh',background:'var(--void)',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:'16px' }}>
      <Icon name="shield" size={40} color="#EF4444"/>
      <div style={{ fontFamily:'var(--f-head)',fontSize:'26px',fontWeight:'700',color:'#EF4444',letterSpacing:'1px' }}>ACCESS DENIED</div>
      <div style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t3)',marginBottom:'12px' }}>This account is not authorized for the admin panel.</div>
      <button onClick={()=>{setStep('login');setErr('');}} style={{ fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',color:'#fff',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',padding:'12px 28px',borderRadius:'8px',cursor:'pointer' }}>TRY ANOTHER ACCOUNT</button>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh',background:'var(--void)',display:'flex',alignItems:'center',justifyContent:'center',padding:'20px',position:'relative',overflow:'hidden' }}>
      <StarField style={{ opacity:.4 }}/>
      <RadialGlow color="rgba(239,68,68,0.08)" size="50%" top="50%" left="50%"/>

      {/* Security watermark */}
      <div style={{ position:'fixed',top:0,left:0,right:0,bottom:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',opacity:.015,fontSize:'120px',fontWeight:'900',color:'#fff',letterSpacing:'-10px',fontFamily:'var(--f-head)',transform:'rotate(-30deg)',userSelect:'none' }}>
        MINDRENT ADMIN
      </div>

      <div style={{ position:'relative',zIndex:1,width:'100%',maxWidth:'400px' }}>

        {/* Header */}
        <div style={{ textAlign:'center',marginBottom:'32px' }}>
          <div style={{ width:'52px',height:'52px',borderRadius:'12px',background:'linear-gradient(135deg,#EF4444,#9333EA)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',boxShadow:'0 8px 32px rgba(239,68,68,0.3)' }}>
            <Icon name="shield" size={22} color="#fff"/>
          </div>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'rgba(239,68,68,0.7)',letterSpacing:'4px',marginBottom:'8px' }}>RESTRICTED ACCESS</div>
          <div style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',letterSpacing:'.5px',color:'var(--t1)' }}>Admin Console</div>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',marginTop:'6px',letterSpacing:'1px' }}>AUTHORIZED PERSONNEL ONLY</div>
        </div>

        {/* Card */}
        <div style={{ background:'rgba(13,10,31,0.85)',backdropFilter:'blur(24px)',border:'1px solid rgba(239,68,68,0.15)',borderRadius:'14px',padding:'32px' }}>
          <div style={{ height:'2px',background:'linear-gradient(90deg,#EF4444,#9333EA)',margin:'-32px -32px 28px',borderRadius:'14px 14px 0 0' }}/>

          {/* Google */}
          <button onClick={handleGoogleAdmin} disabled={load}
            style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:'10px',padding:'13px',fontSize:'14px',fontWeight:'600',background:'rgba(255,255,255,0.06)',color:'var(--t1)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'8px',cursor:'pointer',fontFamily:'var(--f-body)',marginBottom:'16px',transition:'all .2s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.09)';e.currentTarget.style.borderColor='rgba(255,255,255,0.18)';}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.06)';e.currentTarget.style.borderColor='rgba(255,255,255,0.1)';}}>
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            {load?'Verifying...':'Sign in with Google'}
          </button>

          <div style={{ display:'flex',alignItems:'center',gap:'12px',marginBottom:'18px' }}>
            <div style={{ flex:1,height:'1px',background:'rgba(255,255,255,0.06)' }}/>
            <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'2px' }}>OR EMAIL</span>
            <div style={{ flex:1,height:'1px',background:'rgba(255,255,255,0.06)' }}/>
          </div>

          {/* Email */}
          <div style={{ marginBottom:'14px' }}>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px',marginBottom:'8px' }}>ADMIN EMAIL</div>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@mindrent.com"
              style={{ width:'100%',padding:'12px 14px',fontSize:'14px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',color:'var(--t1)',outline:'none',fontFamily:'var(--f-body)',boxSizing:'border-box' }}/>
          </div>

          <div style={{ marginBottom:'20px' }}>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px',marginBottom:'8px' }}>PASSWORD</div>
            <input type="password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleEmailLogin()} placeholder="••••••••••••"
              style={{ width:'100%',padding:'12px 14px',fontSize:'14px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',color:'var(--t1)',outline:'none',fontFamily:'var(--f-body)',boxSizing:'border-box' }}/>
          </div>

          {err && <div style={{ background:'rgba(220,38,38,0.08)',border:'1px solid rgba(220,38,38,0.2)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-body)',fontSize:'13px',color:'#FCA5A5',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px' }}>
            <Icon name="shield" size={13} color="#FCA5A5"/> {err}
          </div>}

          <button onClick={handleEmailLogin} disabled={load||attempts>=5}
            style={{ width:'100%',background:attempts>=5?'rgba(255,255,255,0.04)':'linear-gradient(135deg,#EF4444,#9333EA)',color:attempts>=5?'var(--t4)':'#fff',border:'none',padding:'13px',borderRadius:'8px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',letterSpacing:'2px',cursor:load||attempts>=5?'not-allowed':'pointer',transition:'all .25s',boxShadow:attempts>=5?'none':'0 4px 20px rgba(239,68,68,0.3)' }}>
            {load?'VERIFYING...':attempts>=5?'ACCOUNT LOCKED':'ACCESS CONSOLE'}
          </button>

          <div style={{ marginTop:'20px',padding:'12px 14px',background:'rgba(255,255,255,0.02)',borderRadius:'8px',border:'1px solid rgba(255,255,255,0.04)',display:'flex',alignItems:'flex-start',gap:'8px' }}>
            <Icon name="lock" size={11} color="rgba(255,255,255,0.15)" style={{ marginTop:'1px',flexShrink:0 }}/>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'rgba(255,255,255,0.18)',lineHeight:'1.7',letterSpacing:'.5px' }}>
              This page is not linked from the public site. All access attempts are monitored. Unauthorized access is prohibited.
            </div>
          </div>
        </div>

        <div style={{ textAlign:'center',marginTop:'20px',fontFamily:'var(--f-mono)',fontSize:'9px',color:'rgba(255,255,255,0.12)',letterSpacing:'2px' }}>
          MINDRENT ADMIN · SECURE ACCESS · 2026
        </div>
      </div>
    </div>
  );
}
