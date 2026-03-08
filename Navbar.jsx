import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  useEffect(() => setMenuOpen(false), [loc.pathname]);

  const links = [
    { to:'/',        label:'Home' },
    { to:'/experts', label:'Find Experts' },
    { to:'/how',     label:'How It Works' },
    { to:'/ghost',   label:'Ghost System' },
  ];

  return (
    <>
      <nav style={{
        position:'fixed', top:0, left:0, right:0, zIndex:1000,
        height:'64px',
        background: scrolled ? 'rgba(5,3,13,0.98)' : 'rgba(5,3,13,0.7)',
        backdropFilter:'blur(24px)',
        borderBottom:`1px solid ${scrolled ? 'rgba(201,168,76,0.2)' : 'rgba(255,255,255,0.06)'}`,
        boxShadow: scrolled ? '0 4px 40px rgba(0,0,0,0.5),0 1px 0 rgba(201,168,76,0.1)' : 'none',
        transition:'all 0.4s cubic-bezier(.4,0,.2,1)',
      }}>
        {/* Scroll progress bar */}
        {scrolled && <div style={{ position:'absolute',bottom:0,left:0,height:'1px',background:'linear-gradient(90deg,var(--gold),var(--purple),var(--blue))',width:'100%',opacity:.6 }}/>}
        <div style={{ maxWidth:'1240px', margin:'0 auto', padding:'0 40px', height:'100%', display:'flex', alignItems:'center', justifyContent:'space-between' }}>

          {/* Logo */}
          <Link to="/" style={{ display:'flex', alignItems:'center', gap:'12px', textDecoration:'none' }}>
            {/* Rotating ring logo */}
            <div style={{ position:'relative', width:'38px', height:'38px' }}>
              <svg width="38" height="38" style={{ position:'absolute', animation:'spinCW 10s linear infinite' }}>
                <defs>
                  <linearGradient id="nring" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C9A84C"/>
                    <stop offset="100%" stopColor="#7B3FBE"/>
                  </linearGradient>
                </defs>
                <circle cx="19" cy="19" r="17" fill="none" stroke="url(#nring)" strokeWidth="1" strokeDasharray="6 3" opacity=".6"/>
              </svg>
              <div style={{ position:'absolute', inset:'7px', background:'linear-gradient(135deg,#C9A84C,#7B3FBE)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <span style={{ fontFamily:'var(--f-head)', fontSize:'13px', fontWeight:'700', color:'#fff', letterSpacing:'1px' }}>M</span>
              </div>
            </div>
            <div>
              <div style={{ fontFamily:'var(--f-head)', fontSize:'20px', fontWeight:'700', letterSpacing:'2px', color:'var(--t1)', lineHeight:1 }}>MINDRENT</div>
              <div style={{ fontFamily:'var(--f-mono)', fontSize:'7px', letterSpacing:'3px', color:'var(--gold)', marginTop:'1px', opacity:.7 }}>EXPERT PLATFORM</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="nav-desktop" style={{ display:'flex', alignItems:'center', gap:'2px' }}>
            {links.map(l => {
              const active = loc.pathname === l.to;
              return (
                <Link key={l.to} to={l.to} style={{
                  fontFamily:'var(--f-head)', fontSize:'13px', fontWeight:'600', letterSpacing:'1px',
                  color: active ? 'var(--gold)' : 'var(--t2)',
                  padding:'8px 16px', borderRadius:'6px',
                  background: active ? 'rgba(201,168,76,0.08)' : 'transparent',
                  border: active ? '1px solid rgba(201,168,76,0.15)' : '1px solid transparent',
                  textDecoration:'none', transition:'all .2s',
                }}
                onMouseEnter={e=>{ if(!active){e.currentTarget.style.color='var(--t1)';e.currentTarget.style.background='rgba(255,255,255,0.04)';e.currentTarget.style.borderColor='rgba(255,255,255,0.07)';} }}
                onMouseLeave={e=>{ if(!active){e.currentTarget.style.color='var(--t2)';e.currentTarget.style.background='transparent';e.currentTarget.style.borderColor='transparent';} }}>
                  {l.label}
                </Link>
              );
            })}
          </div>

          {/* Right */}
          <div className="nav-desktop" style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            {/* Claude AI status */}
            <div style={{ display:'flex', alignItems:'center', gap:'7px', padding:'6px 14px', borderRadius:'100px', background:'rgba(123,63,190,0.1)', border:'1px solid rgba(123,63,190,0.25)' }}>
              <div style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#10B981', boxShadow:'0 0 8px #10B981', animation:'pulseGlow 2s ease-in-out infinite' }}/>
              <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--purple3)', letterSpacing:'1px' }}>CLAUDE AI</span>
            </div>

            {user ? (
              <>
                <button onClick={() => nav(`/dashboard/${user.role}`)} style={{ fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'600', letterSpacing:'1.5px', color:'var(--gold)', border:'1px solid var(--gold-b)', padding:'9px 20px', borderRadius:'8px', cursor:'pointer', background:'transparent', transition:'all .2s' }}
                  onMouseEnter={e=>{e.currentTarget.style.background='var(--gold-dim)';}}
                  onMouseLeave={e=>{e.currentTarget.style.background='transparent';}}>
                  DASHBOARD
                </button>
                <button onClick={() => { logout(); nav('/'); }} style={{ fontFamily:'var(--f-head)', fontSize:'11px', letterSpacing:'1px', color:'var(--t3)', background:'none', border:'none', cursor:'pointer', padding:'8px' }}>
                  SIGN OUT
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" style={{ fontFamily:'var(--f-head)', fontSize:'12px', letterSpacing:'1px', color:'var(--t2)', padding:'9px 16px', textDecoration:'none', transition:'color .2s' }}
                  onMouseEnter={e=>e.currentTarget.style.color='var(--t1)'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--t2)'}>
                  SIGN IN
                </Link>
                <Link to="/auth" style={{ display:'inline-flex', alignItems:'center', gap:'8px', fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', letterSpacing:'1.5px', color:'#fff', background:'linear-gradient(135deg,var(--gold),var(--purple))', padding:'10px 24px', borderRadius:'8px', textDecoration:'none', boxShadow:'0 4px 20px rgba(201,168,76,0.25)', transition:'transform .2s,box-shadow .2s' }}
                  onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 32px rgba(123,63,190,0.4)';}}
                  onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 4px 20px rgba(201,168,76,0.25)';}}>
                  GET STARTED
                </Link>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button className="nav-hamburger" onClick={()=>setMenuOpen(!menuOpen)} style={{ display:'none', flexDirection:'column', gap:'5px', padding:'8px', background:'none', border:'none', cursor:'pointer' }}>
            {[0,1,2].map(i=>(
              <span key={i} style={{ display:'block', width:'22px', height:'1.5px', background:'var(--t1)', borderRadius:'2px', transition:'all .3s',
                transform: menuOpen&&i===0?'rotate(45deg) translate(5px,5px)':menuOpen&&i===2?'rotate(-45deg) translate(5px,-5px)':'none',
                opacity: menuOpen&&i===1?0:1
              }}/>
            ))}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ position:'fixed', top:'64px', left:0, right:0, bottom:0, background:'rgba(5,3,13,0.98)', backdropFilter:'blur(20px)', zIndex:999, padding:'28px 24px', display:'flex', flexDirection:'column', gap:'4px', borderTop:'1px solid var(--gold-b)', overflowY:'auto' }}>
          {links.map(l=>(
            <Link key={l.to} to={l.to} style={{ fontFamily:'var(--f-head)', fontSize:'24px', fontWeight:'600', letterSpacing:'2px', color: loc.pathname===l.to?'var(--gold)':'var(--t2)', padding:'14px 16px', textDecoration:'none', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
              {l.label.toUpperCase()}
            </Link>
          ))}
          <div style={{ marginTop:'24px', display:'flex', flexDirection:'column', gap:'10px' }}>
            {user ? (
              <button onClick={()=>{nav(`/dashboard/${user.role}`);setMenuOpen(false);}} style={{ width:'100%', padding:'16px', background:'linear-gradient(135deg,var(--gold),var(--purple))', color:'#fff', borderRadius:'10px', fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'700', letterSpacing:'2px', cursor:'pointer' }}>DASHBOARD</button>
            ) : (
              <Link to="/auth" onClick={()=>setMenuOpen(false)} style={{ display:'block', width:'100%', padding:'16px', background:'linear-gradient(135deg,var(--gold),var(--purple))', color:'#fff', borderRadius:'10px', fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'700', textDecoration:'none', textAlign:'center', letterSpacing:'2px' }}>GET STARTED</Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
