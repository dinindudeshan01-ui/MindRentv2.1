import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, IconCircle } from './Icons';
import { ScanLines } from './Backgrounds';

export default function ExpertCard({ expert }) {
  const nav = useNavigate();
  const [h, setH] = useState(false);
  const gold = expert.badge === 'Top Expert' || expert.badge === 'Top Rated';
  const initials = expert.initials || (expert.name || '').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const rateDisplay = typeof expert.rate === 'number' ? `$${expert.rate}` : expert.rate || '—';

  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        position:'relative',
        background: h ? 'rgba(22,18,48,0.95)' : 'rgba(13,10,31,0.75)',
        borderRadius: '14px',
        padding: '24px',
        transition: 'all .38s cubic-bezier(.4,0,.2,1)',
        transform: h ? 'translateY(-6px)' : 'none',
        boxShadow: h
          ? `0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px ${gold?'rgba(201,168,76,0.35)':'rgba(123,63,190,0.3)'}`
          : '0 0 0 1px rgba(255,255,255,0.07)',
        cursor: 'default',
        overflow: 'hidden',
      }}
    >
      {/* Animated top gradient line */}
      <div style={{ position:'absolute',top:0,left:0,right:0,height:'2px',background:`linear-gradient(90deg,${gold?'var(--gold)':'var(--purple)'},${gold?'var(--purple2)':'var(--blue)'})`,opacity:h?1:0,transition:'opacity .35s' }}/>

      {/* Glow blob behind card on hover */}
      {h && <div style={{ position:'absolute', top:'-40%', left:'-20%', width:'80%', height:'120%', background:`radial-gradient(ellipse,${gold?'rgba(201,168,76,0.08)':'rgba(123,63,190,0.08)'} 0%,transparent 70%)`, pointerEvents:'none' }}/>}

      <ScanLines opacity={.02}/>

      {/* Header */}
      <div style={{ position:'relative', display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'18px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <div style={{ position:'relative' }}>
            <div style={{
              width:'48px', height:'48px', borderRadius:'11px',
              background:'linear-gradient(135deg,var(--gold),var(--purple))',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow: h ? `0 4px 20px rgba(${gold?'201,168,76':'123,63,190'},0.4)` : 'none',
              transition:'box-shadow .35s',
            }}>
              <span style={{ fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'700', color:'#fff', letterSpacing:'1px' }}>{initials}</span>
            </div>
            {expert.online && (
              <div style={{ position:'absolute',bottom:'-2px',right:'-2px',width:'12px',height:'12px',borderRadius:'50%',background:'#10B981',border:'2px solid var(--deep)',boxShadow:'0 0 8px rgba(16,185,129,0.8)' }}/>
            )}
          </div>
          <div>
            <div style={{ fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'600', letterSpacing:'.5px', color:'var(--t1)' }}>{expert.name}</div>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'1px', marginTop:'2px', opacity:.8 }}>
              {expert.specialty || expert.field} · {expert.experience || expert.exp}
            </div>
          </div>
        </div>
        <span style={{
          fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'1px', padding:'4px 10px',
          borderRadius:'100px', whiteSpace:'nowrap',
          background: gold ? 'rgba(201,168,76,0.1)' : 'rgba(123,63,190,0.12)',
          color: gold ? 'var(--gold)' : 'var(--purple3)',
          border:`1px solid ${gold?'rgba(201,168,76,0.25)':'rgba(123,63,190,0.3)'}`,
        }}>
          {(expert.badge||'').toUpperCase()}
        </span>
      </div>

      {/* Stats */}
      <div style={{ position:'relative', display:'flex', gap:'16px', alignItems:'center', marginBottom:'16px', paddingBottom:'16px', borderBottom:`1px solid rgba(255,255,255,${h?.08:.05})` }}>
        <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
          <Icon name="star" size={11} color="var(--gold)"/>
          <span style={{ fontFamily:'var(--f-mono)', fontSize:'12px', fontWeight:'600', color:'var(--t1)' }}>{expert.rating}</span>
        </div>
        <span style={{ fontFamily:'var(--f-mono)', fontSize:'10px', color:'var(--t3)', letterSpacing:'.5px' }}>{expert.sessions} sessions</span>
        {expert.online && (
          <span style={{ marginLeft:'auto', fontFamily:'var(--f-mono)', fontSize:'9px', color:'#10B981', letterSpacing:'1px', display:'flex', alignItems:'center', gap:'4px' }}>
            <span style={{ width:'4px',height:'4px',borderRadius:'50%',background:'#10B981',boxShadow:'0 0 6px rgba(16,185,129,.9)',display:'inline-block' }}/>
            ONLINE
          </span>
        )}
      </div>

      {/* Footer */}
      <div style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t4)', letterSpacing:'2px', marginBottom:'2px' }}>RATE / HR</div>
          <div style={{ fontFamily:'var(--f-head)', fontSize:'26px', fontWeight:'700', letterSpacing:'1px', background:'linear-gradient(135deg,var(--gold),var(--gold2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', filter:h?'drop-shadow(0 0 8px rgba(201,168,76,0.4))':'none', transition:'filter .35s' }}>
            {rateDisplay}
          </div>
        </div>
        <div style={{ display:'flex', gap:'8px' }}>
          <button onClick={e=>{e.stopPropagation();nav(`/expert/${expert.id}`);}}
            style={{ fontFamily:'var(--f-head)', fontSize:'9px', fontWeight:'500', letterSpacing:'1.5px', color:'var(--t3)', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', padding:'9px 14px', borderRadius:'7px', cursor:'pointer', transition:'all .2s' }}
            onMouseEnter={e=>{e.currentTarget.style.color='var(--gold)';e.currentTarget.style.borderColor='rgba(201,168,76,0.3)';e.currentTarget.style.background='rgba(201,168,76,0.05)';}}
            onMouseLeave={e=>{e.currentTarget.style.color='var(--t3)';e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.background='rgba(255,255,255,0.04)';}}>
            PROFILE
          </button>
          <button onClick={e=>{e.stopPropagation();nav(`/booking/${expert.id}`);}}
            style={{ fontFamily:'var(--f-head)', fontSize:'9px', fontWeight:'700', letterSpacing:'1.5px', color:'#fff', background:h?'linear-gradient(135deg,var(--gold),var(--purple))':'rgba(201,168,76,0.15)', border:`1px solid ${h?'transparent':'rgba(201,168,76,0.25)'}`, padding:'9px 18px', borderRadius:'7px', cursor:'pointer', transition:'all .3s', boxShadow:h?'0 4px 20px rgba(201,168,76,0.35)':'none' }}>
            BOOK
          </button>
        </div>
      </div>
    </div>
  );
}
