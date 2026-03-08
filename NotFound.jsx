import React from 'react';
import { useNavigate } from 'react-router-dom';
import { StarField, RadialGlow } from '../components/Backgrounds';
import { Icon } from '../components/Icons';

export default function NotFound() {
  const nav = useNavigate();
  return (
    <div style={{ minHeight:'100vh', background:'var(--void)', display:'flex', alignItems:'center', justifyContent:'center', padding:'80px 20px', position:'relative', overflow:'hidden' }}>
      <StarField style={{ opacity:.5 }}/>
      <RadialGlow color="rgba(123,63,190,0.12)" size="50%" top="50%" left="50%"/>
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <div style={{ fontFamily:'var(--f-head)', fontSize:'clamp(80px,18vw,180px)', fontWeight:'700', letterSpacing:'-4px', color:'rgba(255,255,255,0.03)', lineHeight:1, userSelect:'none', marginBottom:'-20px' }}>404</div>
        <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'4px', marginBottom:'16px' }}>PAGE NOT FOUND_</div>
        <h1 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(24px,4vw,42px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)', marginBottom:'12px' }}>
          Lost in <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Space</span>
        </h1>
        <p style={{ fontFamily:'var(--f-body)', fontSize:'15px', color:'var(--t2)', marginBottom:'36px' }}>
          The page you're looking for doesn't exist.
        </p>
        <div style={{ display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap' }}>
          <button onClick={()=>nav('/')} style={{ display:'inline-flex',alignItems:'center',gap:'8px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',color:'#fff',background:'linear-gradient(135deg,var(--gold),var(--purple))',border:'none',padding:'14px 32px',borderRadius:'8px',cursor:'pointer',boxShadow:'0 4px 20px rgba(201,168,76,0.25)' }}>
            <Icon name="arrow" size={14} color="#fff" style={{ transform:'rotate(180deg)' }}/> HOME
          </button>
          <button onClick={()=>nav('/experts')} style={{ fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'600',letterSpacing:'2px',color:'var(--t2)',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.09)',padding:'14px 28px',borderRadius:'8px',cursor:'pointer' }}>
            BROWSE EXPERTS
          </button>
        </div>
      </div>
    </div>
  );
}
