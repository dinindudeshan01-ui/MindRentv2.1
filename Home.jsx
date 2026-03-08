import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, IconCircle } from '../components/Icons';
import { StarField, GlobeGlow, DarkHex, DotMatrix, CircuitLines, ScanLines, RadialGlow, NeuralNet, Aurora, GridLines, NoiseGrain } from '../components/Backgrounds';

/* ─── UTILS ─── */
function useReveal() {
  const ref = useRef(null); const [v,setV]=useState(false);
  useEffect(()=>{ const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true);},{threshold:.1}); if(ref.current)obs.observe(ref.current); return()=>obs.disconnect(); },[]);
  return [ref,v];
}
function Reveal({children,delay=0,dir='up'}){
  const [ref,v]=useReveal();
  const from=dir==='left'?'translateX(-24px)':'translateY(28px)';
  return <div ref={ref} style={{opacity:v?1:0,transform:v?'none':from,transition:`opacity .9s ${delay}s cubic-bezier(.4,0,.2,1),transform .9s ${delay}s cubic-bezier(.4,0,.2,1)`}}>{children}</div>;
}
function useCounter(target,dur=2400){
  const [v,setV]=useState(0); const ref=useRef(null);
  useEffect(()=>{
    const obs=new IntersectionObserver(([e])=>{
      if(!e.isIntersecting)return; obs.disconnect();
      let s=null;
      const t=ts=>{if(!s)s=ts;const p=Math.min((ts-s)/dur,1);const e2=p<.5?2*p*p:-1+(4-2*p)*p;setV(Math.floor(e2*target));if(p<1)requestAnimationFrame(t);else setV(target);};
      requestAnimationFrame(t);
    },{threshold:.3});
    if(ref.current)obs.observe(ref.current);
    return()=>obs.disconnect();
  },[target,dur]);
  return [v,ref];
}
function useIsMobile(){ const [m,setM]=useState(window.innerWidth<=768); useEffect(()=>{const h=()=>setM(window.innerWidth<=768);window.addEventListener('resize',h);return()=>window.removeEventListener('resize',h);},[]);return m; }

/* ─── PHASE CARD (like reference "Phase 01 Initial Assessments") ─── */
function PhaseCard({ n, icon, title, color, activities, outputs, delay=0 }) {
  const [h,setH]=useState(false);
  return (
    <Reveal delay={delay}>
      <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={{
        background: h?'rgba(26,23,54,0.9)':'rgba(19,16,43,0.7)',
        border:`1px solid ${h?`${color}35`:'rgba(255,255,255,0.08)'}`,
        borderRadius:'12px', overflow:'hidden',
        transition:'all .35s', boxShadow:h?`0 20px 50px rgba(0,0,0,0.4),0 0 0 1px ${color}15`:'none',
        position:'relative',
      }}>
        {/* Top accent line */}
        <div style={{height:'2px',background:`linear-gradient(90deg,${color},transparent)`,opacity:.7}}/>
        {/* Phase header */}
        <div style={{ padding:'28px 28px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display:'flex', alignItems:'flex-start', gap:'16px' }}>
            <div style={{ flexShrink:0 }}>
              <div style={{ fontFamily:'var(--f-head)', fontSize:'11px', letterSpacing:'3px', color:'var(--t3)', marginBottom:'4px' }}>Phase</div>
              <div style={{ fontFamily:'var(--f-head)', fontSize:'42px', fontWeight:'700', lineHeight:.9, color:'rgba(255,255,255,0.06)' }}>{n}</div>
            </div>
            <div style={{ flex:1 }}>
              <IconCircle name={icon} size={48} iconSize={20} color={color} bg={`${color}15`} border={`${color}25`} style={{ marginBottom:'12px' }} animated={h}/>
              <div style={{ fontFamily:'var(--f-head)', fontSize:'18px', fontWeight:'600', letterSpacing:'1px', color:'var(--t1)' }}>{title}</div>
            </div>
          </div>
        </div>

        {/* Activities */}
        <div style={{ padding:'18px 28px 0' }}>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', letterSpacing:'3px', color:color, marginBottom:'12px', opacity:.8 }}>ACTIVITIES_</div>
          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'8px' }}>
            {activities.map((a,i) => (
              <li key={i} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                <div style={{ width:'4px', height:'4px', borderRadius:'50%', background:color, flexShrink:0, marginTop:'6px', opacity:.7 }}/>
                <span style={{ fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t2)', lineHeight:'1.6' }}>{a}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Divider dot */}
        <div style={{ display:'flex', justifyContent:'center', padding:'16px 0' }}>
          <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:`${color}50`, boxShadow:`0 0 8px ${color}` }}/>
        </div>

        {/* Outputs */}
        <div style={{ padding:'0 28px 24px', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', letterSpacing:'3px', color:'var(--t3)', margin:'16px 0 12px', }}>OUTPUT_</div>
          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'6px' }}>
            {outputs.map((o,i) => (
              <li key={i} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                <Icon name="check" size={12} color="var(--gold)" style={{ flexShrink:0, marginTop:'3px' }}/>
                <span style={{ fontFamily:'var(--f-body)', fontSize:'12px', color:'var(--t3)', lineHeight:'1.6' }}>{o}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Reveal>
  );
}

/* ─── EXPERT CARD ─── */
function ExpertCard({ name, initials, field, exp, rate, rating, sessions, badge, online, id, delay=0 }) {
  const nav=useNavigate(); const [h,setH]=useState(false);
  const gold=badge==='Top Expert'||badge==='Top Rated';
  return (
    <Reveal delay={delay}>
      <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={{
        background:h?'rgba(26,23,54,0.9)':'rgba(13,10,31,0.6)',
        border:`1px solid ${h?'rgba(201,168,76,0.3)':'rgba(255,255,255,0.07)'}`,
        borderRadius:'12px', padding:'24px', transition:'all .35s',
        transform:h?'translateY(-6px)':'none',
        boxShadow:h?'0 20px 50px rgba(0,0,0,0.5)':'none',
        position:'relative', overflow:'hidden',
      }}>
        {/* Top line */}
        <div style={{ position:'absolute',top:0,left:0,right:0,height:'2px',background:'linear-gradient(90deg,var(--gold),var(--purple))',opacity:h?0.8:0,transition:'opacity .3s' }}/>
        <ScanLines opacity={.03}/>
        {/* Header */}
        <div style={{ position:'relative', display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:'48px', height:'48px', borderRadius:'10px', background:'linear-gradient(135deg,var(--gold),var(--purple))', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:h?'0 4px 20px rgba(201,168,76,0.35)':'none', transition:'box-shadow .3s' }}>
                <span style={{ fontFamily:'var(--f-head)', fontSize:'16px', fontWeight:'700', color:'#fff', letterSpacing:'1px' }}>{initials}</span>
              </div>
              {online && <div style={{ position:'absolute',bottom:'-2px',right:'-2px',width:'12px',height:'12px',borderRadius:'50%',background:'#10B981',border:'2px solid var(--deep)',boxShadow:'0 0 8px rgba(16,185,129,0.7)' }}/>}
            </div>
            <div>
              <div style={{ fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'600', letterSpacing:'.5px', color:'var(--t1)' }}>{name}</div>
              <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'1px', marginTop:'2px', opacity:.8 }}>{field} · {exp}</div>
            </div>
          </div>
          <span style={{ fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'1.5px', padding:'4px 10px', borderRadius:'100px', background:gold?'rgba(201,168,76,0.1)':'rgba(123,63,190,0.12)', color:gold?'var(--gold)':'var(--purple3)', border:`1px solid ${gold?'rgba(201,168,76,0.25)':'rgba(123,63,190,0.3)'}` }}>{badge.toUpperCase()}</span>
        </div>
        {/* Stats */}
        <div style={{ position:'relative', display:'flex', gap:'20px', marginBottom:'18px', paddingBottom:'16px', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
            <Icon name="star" size={11} color="var(--gold)"/>
            <span style={{ fontFamily:'var(--f-mono)', fontSize:'12px', fontWeight:'500', color:'var(--t1)' }}>{rating}</span>
          </div>
          <span style={{ fontFamily:'var(--f-mono)', fontSize:'10px', color:'var(--t3)', letterSpacing:'.5px' }}>{sessions} sessions</span>
          {online && <span style={{ marginLeft:'auto', fontFamily:'var(--f-mono)', fontSize:'9px', color:'#10B981', letterSpacing:'1px', display:'flex', alignItems:'center', gap:'4px' }}><span style={{ width:'4px',height:'4px',borderRadius:'50%',background:'#10B981',boxShadow:'0 0 5px rgba(16,185,129,.8)',display:'inline-block' }}/>ONLINE</span>}
        </div>
        {/* Footer */}
        <div style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t4)', letterSpacing:'2px', marginBottom:'2px' }}>RATE / HR</div>
            <div style={{ fontFamily:'var(--f-head)', fontSize:'26px', fontWeight:'700', letterSpacing:'1px', background:'linear-gradient(135deg,var(--gold),var(--gold2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{rate}</div>
          </div>
          <div style={{ display:'flex', gap:'8px' }}>
            <button onClick={e=>{e.stopPropagation();nav(`/expert/${id}`);}} style={{ fontFamily:'var(--f-head)', fontSize:'10px', fontWeight:'500', letterSpacing:'1.5px', color:'var(--t3)', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', padding:'9px 14px', borderRadius:'8px', cursor:'pointer', transition:'all .2s' }}
              onMouseEnter={e=>{e.currentTarget.style.color='var(--gold)';e.currentTarget.style.borderColor='var(--gold-b)';}}
              onMouseLeave={e=>{e.currentTarget.style.color='var(--t3)';e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';}}>
              PROFILE
            </button>
            <button onClick={e=>{e.stopPropagation();nav(`/booking/${id}`);}} style={{ fontFamily:'var(--f-head)', fontSize:'10px', fontWeight:'700', letterSpacing:'1.5px', color:'#fff', background:h?'linear-gradient(135deg,var(--gold),var(--purple))':'rgba(201,168,76,0.15)', border:`1px solid ${h?'transparent':'rgba(201,168,76,0.25)'}`, padding:'9px 18px', borderRadius:'8px', cursor:'pointer', transition:'all .3s', boxShadow:h?'0 4px 20px rgba(201,168,76,0.35)':'none' }}>
              BOOK
            </button>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ─── CATEGORY CHIP ─── */
function CatChip({ icon, label, count, color, delay=0 }) {
  const nav=useNavigate(); const [h,setH]=useState(false);
  return (
    <Reveal delay={delay}>
      <div onClick={()=>nav('/experts')} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={{
        display:'flex', alignItems:'center', gap:'14px',
        background:h?'rgba(26,23,54,0.9)':'rgba(19,16,43,0.5)',
        border:`1px solid ${h?`${color}35`:'rgba(255,255,255,0.07)'}`,
        borderRadius:'10px', padding:'18px 20px', cursor:'pointer',
        transition:'all .3s', transform:h?'translateY(-3px)':'none',
        boxShadow:h?`0 12px 30px rgba(0,0,0,0.4)`:'none',
        position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute',top:0,left:0,bottom:0,width:'2px',background:`linear-gradient(to bottom,${color},transparent)`,opacity:h?.8:0,transition:'opacity .3s' }}/>
        <IconCircle name={icon} size={40} iconSize={16} color={color} bg={`${color}12`} border={`${color}20`}/>
        <div>
          <div style={{ fontFamily:'var(--f-head)', fontSize:'14px', fontWeight:'600', letterSpacing:'.8px', color:h?'var(--t1)':'var(--t2)', transition:'color .2s' }}>{label}</div>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'1px', marginTop:'2px' }}>{count} EXPERTS</div>
        </div>
      </div>
    </Reveal>
  );
}

/* ─── STAT BLOCK ─── */
function StatBlock({target,suffix='',label,sub,delay=0}){
  const [v,ref]=useCounter(target);
  return(
    <div ref={ref} style={{textAlign:'center',padding:'40px 24px',position:'relative'}}>
      <div style={{fontFamily:'var(--f-head)',fontSize:'clamp(40px,4.5vw,64px)',fontWeight:'700',letterSpacing:'-1px',lineHeight:1,marginBottom:'8px',background:'linear-gradient(135deg,var(--gold),var(--gold2))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
        {v.toLocaleString()}{suffix}
      </div>
      <div style={{fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',letterSpacing:'2px',color:'var(--t2)',textTransform:'uppercase'}}>{label}</div>
      {sub&&<div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1.5px',marginTop:'4px'}}>{sub}</div>}
    </div>
  );
}

const EXPERTS = [
  { id:'1', name:'Dr. Priya Nair',   initials:'PN', field:'Cardiology',     exp:'22 yrs', rate:'$85', rating:'4.9', sessions:'1,240', badge:'Top Expert', online:true },
  { id:'2', name:'Rohan Fernando',   initials:'RF', field:'Corporate Law',  exp:'18 yrs', rate:'$95', rating:'4.8', sessions:'980',   badge:'Verified',   online:true },
  { id:'3', name:'Dr. Amara Silva',  initials:'AS', field:'Psychology',     exp:'15 yrs', rate:'$70', rating:'5.0', sessions:'2,100', badge:'Top Rated',  online:false },
  { id:'4', name:'Kasun Perera',     initials:'KP', field:'Software Arch.', exp:'12 yrs', rate:'$60', rating:'4.9', sessions:'760',   badge:'Verified',   online:true },
];

const CATS = [
  {icon:'medicine',  label:'Medicine',   count:'240+', color:'#3B82F6'},
  {icon:'legal',     label:'Legal',      count:'185+', color:'var(--gold)'},
  {icon:'psychology',label:'Psychology', count:'160+', color:'var(--purple2)'},
  {icon:'technology',label:'Technology', count:'320+', color:'#10B981'},
  {icon:'finance',   label:'Finance',    count:'210+', color:'var(--gold2)'},
  {icon:'education', label:'Education',  count:'190+', color:'#60A5FA'},
  {icon:'business',  label:'Business',   count:'275+', color:'var(--purple3)'},
  {icon:'creative',  label:'Creative',   count:'145+', color:'#F472B6'},
];

/* ══════════════════════════════════
   MAIN
══════════════════════════════════ */
export default function Home() {
  const nav = useNavigate();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState('');

  return (
    <div style={{ background:'var(--void)', paddingTop:'64px' }}>

      {/* ══ HERO — Aurora Space ══ */}
      <section style={{ position:'relative', minHeight:isMobile?'auto':'100vh', display:'flex', alignItems:'center', overflow:'hidden', background:'linear-gradient(180deg,var(--void) 0%,#070418 50%,#0A0520 100%)', padding:isMobile?'60px 20px 80px':'0 60px' }}>
        <StarField style={{ opacity:.7 }}/>
        <Aurora/>
        <GlobeGlow/>
        <GridLines opacity={0.025} color="rgba(123,63,190,1)"/>
        <NoiseGrain opacity={0.025}/>
        {/* Radial glow behind content */}
        <RadialGlow color="rgba(123,63,190,0.2)" size="70%" top="40%" left="30%"/>
        <RadialGlow color="rgba(201,168,76,0.1)" size="50%" top="30%" left="70%"/>
        {/* Gradient overlay bottom */}
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'200px', background:'linear-gradient(to top,var(--void),transparent)', zIndex:5, pointerEvents:'none' }}/>

        <div style={{ position:'relative', zIndex:10, maxWidth:'1240px', margin:'0 auto', width:'100%', display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:isMobile?'48px':'80px', alignItems:'center', padding:isMobile?'0':'120px 0' }}>

          {/* LEFT */}
          <div>
            {/* Status badge */}
            <div style={{ display:'inline-flex', alignItems:'center', gap:'10px', border:'1px solid rgba(16,185,129,0.3)', borderRadius:'4px', padding:'7px 16px', marginBottom:'32px', animation:'fadeUp .6s .2s both', background:'rgba(16,185,129,0.06)', backdropFilter:'blur(8px)' }}>
              <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#10B981', boxShadow:'0 0 10px #10B981', animation:'pulseGlow 2s ease-in-out infinite' }}/>
              <span style={{ fontFamily:'var(--f-mono)', fontSize:'10px', color:'#10B981', letterSpacing:'2.5px' }}>1,840 VERIFIED EXPERTS · LIVE NOW</span>
            </div>

            {/* Heading */}
            <h1 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'42px':'clamp(48px,5.5vw,78px)', fontWeight:'700', lineHeight:1.05, letterSpacing:'-1px', color:'var(--t1)', marginBottom:'22px', animation:'fadeUp .8s .3s both' }}>
              Expert Advice.<br/>
              <span style={{ background:'linear-gradient(135deg,var(--gold),var(--gold2),var(--purple3),var(--gold))', backgroundSize:'300%', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', animation:'aurora 5s ease-in-out infinite' }}>
                In 90 Seconds.
              </span>
            </h1>

            <p style={{ fontFamily:'var(--f-body)', fontSize:isMobile?'15px':'17px', color:'var(--t2)', lineHeight:'1.85', maxWidth:'480px', marginBottom:'40px', animation:'fadeUp .8s .45s both' }}>
              Connect with verified doctors, lawyers, psychologists and specialists. The world's most generous platform — experts keep <strong style={{ color:'var(--gold)', fontWeight:'600' }}>97%</strong> of every session.
            </p>

            {/* Search bar */}
            <div style={{ animation:'fadeUp .8s .6s both' }}>
              <div style={{ display:'flex', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(201,168,76,0.25)', borderRadius:'10px', overflow:'hidden', marginBottom:'16px', backdropFilter:'blur(16px)', boxShadow:'0 4px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)' }}>
                <div style={{ display:'flex', alignItems:'center', paddingLeft:'18px', color:'var(--t3)' }}>
                  <Icon name="search" size={15}/>
                </div>
                <input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&nav('/experts')}
                  placeholder="Search specialist, condition, or expert name..."
                  style={{ flex:1, padding:'17px 16px', fontSize:'14px', border:'none', outline:'none', fontFamily:'var(--f-body)', color:'var(--t1)', background:'transparent' }}/>
                <button onClick={()=>nav('/experts')} style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))', color:'#fff', padding:'17px 28px', fontFamily:'var(--f-head)', fontSize:'11px', fontWeight:'700', letterSpacing:'2px', border:'none', cursor:'pointer', transition:'opacity .2s', whiteSpace:'nowrap' }}
                  onMouseEnter={e=>e.currentTarget.style.opacity='.85'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
                  SEARCH
                </button>
              </div>
              {/* Quick filters */}
              <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
                {['Cardiology','Corporate Law','Tax Advisory','Psychotherapy','Software Architecture'].map(t=>(
                  <button key={t} onClick={()=>nav('/experts')} style={{ fontFamily:'var(--f-mono)', fontSize:'9px', letterSpacing:'1.5px', color:'var(--t3)', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', padding:'6px 14px', borderRadius:'4px', cursor:'pointer', transition:'all .2s' }}
                    onMouseEnter={e=>{e.currentTarget.style.color='var(--gold)';e.currentTarget.style.borderColor='var(--gold-b)';e.currentTarget.style.background='var(--gold-dim)';}}
                    onMouseLeave={e=>{e.currentTarget.style.color='var(--t3)';e.currentTarget.style.borderColor='rgba(255,255,255,0.07)';e.currentTarget.style.background='rgba(255,255,255,0.03)';}}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT — Live session card */}
          {!isMobile && (
            <div style={{ animation:'fadeIn 1s .7s both', position:'relative' }}>
              {/* Main session card */}
              <div style={{ background:'rgba(19,16,43,0.8)', backdropFilter:'blur(20px)', border:'1px solid rgba(201,168,76,0.2)', borderRadius:'14px', overflow:'hidden', boxShadow:'0 40px 80px rgba(0,0,0,0.5)', animation:'floatUp 9s ease-in-out infinite' }}>
                <div style={{ height:'2px', background:'linear-gradient(90deg,var(--gold),var(--purple))' }}/>
                <div style={{ padding:'24px' }}>
                  {/* Expert row */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'20px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                      <div style={{ width:'44px', height:'44px', borderRadius:'10px', background:'linear-gradient(135deg,var(--gold),var(--purple))', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <span style={{ fontFamily:'var(--f-head)', fontSize:'14px', fontWeight:'700', color:'#fff' }}>PN</span>
                      </div>
                      <div>
                        <div style={{ fontFamily:'var(--f-head)', fontSize:'14px', fontWeight:'600', letterSpacing:'.5px', color:'var(--t1)' }}>Dr. Priya Nair</div>
                        <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'1px', marginTop:'1px', opacity:.8 }}>CARDIOLOGIST · 22 YRS</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'6px', background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:'4px', padding:'5px 12px' }}>
                      <div style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#10B981', boxShadow:'0 0 6px #10B981' }}/>
                      <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'#10B981', letterSpacing:'1px' }}>LIVE SESSION</span>
                    </div>
                  </div>
                  {/* Query */}
                  <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'8px', padding:'14px 16px', marginBottom:'12px' }}>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t3)', letterSpacing:'2.5px', marginBottom:'8px' }}>PATIENT QUERY</div>
                    <div style={{ fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t2)', lineHeight:'1.7' }}>"I've been experiencing chest tightness after moderate exercise. Should I be concerned?"</div>
                  </div>
                  {/* AI Assist */}
                  <div style={{ background:'rgba(123,63,190,0.08)', border:'1px solid rgba(123,63,190,0.2)', borderRadius:'8px', padding:'14px 16px', marginBottom:'20px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px' }}>
                      <div style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))', borderRadius:'3px', padding:'2px 8px' }}>
                        <span style={{ fontFamily:'var(--f-mono)', fontSize:'7px', color:'#fff', letterSpacing:'2px', fontWeight:'700' }}>CLAUDE AI</span>
                      </div>
                      <span style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t3)', letterSpacing:'1.5px' }}>ASSISTING DR. NAIR</span>
                    </div>
                    <div style={{ fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t2)', lineHeight:'1.7' }}>Post-exertional chest tightness — stress echocardiogram recommended. Reviewing 3 relevant clinical studies...</div>
                  </div>
                  {/* CTA row */}
                  <div style={{ display:'flex', gap:'10px' }}>
                    <button onClick={()=>nav('/booking/1')} style={{ flex:1, background:'linear-gradient(135deg,var(--gold),var(--purple))', color:'#fff', border:'none', borderRadius:'8px', padding:'13px', fontFamily:'var(--f-head)', fontSize:'11px', fontWeight:'700', letterSpacing:'2px', cursor:'pointer', boxShadow:'0 4px 20px rgba(201,168,76,0.3)', transition:'transform .2s,box-shadow .2s' }}
                      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 28px rgba(123,63,190,0.45)';}}
                      onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 4px 20px rgba(201,168,76,0.3)';}}>
                      BOOK SESSION · $85/HR
                    </button>
                    <button style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'8px', padding:'13px 16px', color:'var(--t2)', cursor:'pointer' }}>
                      <Icon name="chat" size={16}/>
                    </button>
                  </div>
                </div>
              </div>
              {/* Floating stat badges */}
              <div style={{ position:'absolute', top:'-18px', right:'-18px', background:'rgba(19,16,43,0.95)', backdropFilter:'blur(12px)', border:'1px solid rgba(201,168,76,0.2)', borderRadius:'10px', padding:'14px 18px', boxShadow:'0 8px 32px rgba(0,0,0,0.4)', animation:'floatUp 7s 1s ease-in-out infinite', textAlign:'center' }}>
                <div style={{ fontFamily:'var(--f-head)', fontSize:'28px', fontWeight:'700', background:'linear-gradient(135deg,var(--gold),var(--gold2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', lineHeight:1 }}>4.9</div>
                <div style={{ display:'flex', justifyContent:'center', gap:'2px', margin:'4px 0' }}>
                  {[1,2,3,4,5].map(i=><Icon key={i} name="star" size={9} color="var(--gold)"/>)}
                </div>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t3)', letterSpacing:'1.5px' }}>AVG RATING</div>
              </div>
              <div style={{ position:'absolute', bottom:'-18px', left:'-18px', background:'rgba(19,16,43,0.95)', backdropFilter:'blur(12px)', border:'1px solid rgba(123,63,190,0.25)', borderRadius:'10px', padding:'14px 18px', boxShadow:'0 8px 32px rgba(0,0,0,0.4)', animation:'floatUp 8s 2s ease-in-out infinite' }}>
                <div style={{ fontFamily:'var(--f-head)', fontSize:'28px', fontWeight:'700', color:'var(--purple3)', lineHeight:1 }}>90s</div>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t3)', letterSpacing:'1.5px', marginTop:'4px' }}>RESPONSE TIME</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ══ TICKER — Reference style ══ */}
      <div style={{ background:'rgba(10,7,24,0.95)', borderTop:'1px solid rgba(201,168,76,0.1)', borderBottom:'1px solid rgba(123,63,190,0.12)', padding:'13px 0', overflow:'hidden', position:'relative' }}>
        <div style={{ position:'absolute',left:0,top:0,bottom:0,width:'60px',background:'linear-gradient(90deg,rgba(10,7,24,1),transparent)',zIndex:2,pointerEvents:'none' }}/>
        <div style={{ position:'absolute',right:0,top:0,bottom:0,width:'60px',background:'linear-gradient(270deg,rgba(10,7,24,1),transparent)',zIndex:2,pointerEvents:'none' }}/>
        <div style={{ display:'flex', width:'max-content', animation:'ticker 30s linear infinite' }}>
          {[...Array(2)].map((_,ri)=>(
            <div key={ri} style={{ display:'flex', gap:0, alignItems:'center' }}>
              {['Medicine','Legal Services','Psychology','Technology','Finance','Education','Business Strategy','Creative Direction','Engineering','Architecture'].map((l,i)=>(
                <React.Fragment key={i}>
                  <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', fontWeight:'500', letterSpacing:'3px', textTransform:'uppercase', color:i%3===0?'var(--gold)':i%3===1?'var(--purple3)':'rgba(255,255,255,0.2)', padding:'0 28px', whiteSpace:'nowrap' }}>{l}</span>
                  <span style={{ width:'1px', height:'14px', background:'rgba(255,255,255,0.08)', flexShrink:0 }}/>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ══ STATS ══ */}
      <section style={{ position:'relative', background:'var(--dark)', borderBottom:'1px solid rgba(255,255,255,0.05)', overflow:'hidden' }}>
        <DotMatrix color="rgba(201,168,76,0.08)" spacing={28}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'repeat(2,1fr)':'repeat(4,1fr)' }}>
            {[
              {target:48200,suffix:'+',label:'Sessions',sub:'Completed'},
              {target:1840,suffix:'+',label:'Experts',sub:'Verified'},
              {target:52,suffix:'',label:'Countries',sub:'Global Reach'},
              {target:97,suffix:'%',label:'Commission',sub:'Kept by Experts'},
            ].map((s,i)=>(
              <div key={i} style={{ borderRight:i<3?'1px solid rgba(255,255,255,0.05)':'none', borderBottom:isMobile&&i<2?'1px solid rgba(255,255,255,0.05)':'none', position:'relative', overflow:'hidden' }}>
                {i===3&&<div style={{ position:'absolute',inset:0,background:'radial-gradient(ellipse at center,rgba(201,168,76,0.06) 0%,transparent 70%)',pointerEvents:'none' }}/>}
                <StatBlock {...s} delay={i*.1}/>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CATEGORIES ══ */}
      <section style={{ position:'relative', padding:isMobile?'64px 20px':'96px 60px', background:'var(--void)', overflow:'hidden' }}>
        <NeuralNet style={{ opacity:.35 }}/>
        <RadialGlow color="rgba(201,168,76,0.06)" size="60%" top="50%" left="80%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ marginBottom:'52px' }}>
              <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(201,168,76,0.07)', border:'1px solid rgba(201,168,76,0.18)', borderRadius:'4px', padding:'6px 16px', marginBottom:'16px' }}>
                <div style={{ width:'4px', height:'4px', background:'var(--gold)', borderRadius:'50%' }}/>
                <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'3px' }}>SPECIALIZATIONS</span>
              </div>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'30px':'clamp(32px,4vw,52px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)' }}>
                Find the Right Expert<br/><span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>For Your Needs</span>
              </h2>
            </div>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(4,1fr)', gap:'10px' }}>
            {CATS.map((c,i)=><CatChip key={i} {...c} delay={i*.06}/>)}
          </div>
        </div>
      </section>

      {/* ══ FEATURED EXPERTS ══ */}
      <section style={{ position:'relative', padding:isMobile?'64px 20px':'96px 60px', background:'var(--dark)', overflow:'hidden' }}>
        <DarkHex opacity={.03} color="rgba(123,63,190,1)"/>
        <Aurora style={{ opacity:.5 }}/>
        <RadialGlow color="rgba(123,63,190,0.08)" size="50%" top="50%" left="50%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:'16px', marginBottom:'48px', flexWrap:'wrap' }}>
              <div>
                <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(123,63,190,0.1)', border:'1px solid rgba(123,63,190,0.25)', borderRadius:'4px', padding:'6px 16px', marginBottom:'14px' }}>
                  <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--purple3)', letterSpacing:'3px' }}>FEATURED EXPERTS</span>
                </div>
                <h2 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'28px':'clamp(30px,3.5vw,48px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)' }}>
                  Meet Our Top <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Specialists</span>
                </h2>
              </div>
              <button onClick={()=>nav('/experts')} style={{ display:'inline-flex', alignItems:'center', gap:'8px', fontFamily:'var(--f-head)', fontSize:'11px', fontWeight:'600', letterSpacing:'2px', color:'var(--gold)', border:'1px solid var(--gold-b)', padding:'11px 22px', borderRadius:'8px', cursor:'pointer', background:'var(--gold-dim)', transition:'all .2s', flexShrink:0 }}
                onMouseEnter={e=>{e.currentTarget.style.background='rgba(201,168,76,0.15)';e.currentTarget.style.borderColor='rgba(201,168,76,0.4)';}}
                onMouseLeave={e=>{e.currentTarget.style.background='var(--gold-dim)';e.currentTarget.style.borderColor='var(--gold-b)';}}>
                VIEW ALL <Icon name="arrowUpRight" size={14} color="var(--gold)"/>
              </button>
            </div>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(4,1fr)', gap:'12px' }}>
            {EXPERTS.map((e,i)=><ExpertCard key={e.id} {...e} delay={i*.09}/>)}
          </div>
        </div>
      </section>

      {/* ══ PROCESS — Phase 01/02/03 exactly like reference ══ */}
      <section style={{ position:'relative', padding:isMobile?'64px 20px':'96px 60px', background:'var(--panel)', overflow:'hidden' }}>
        <CircuitLines opacity={.06}/>
        <RadialGlow color="rgba(59,130,246,0.08)" size="70%" top="40%" left="20%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ textAlign:'center', marginBottom:'64px' }}>
              <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(123,63,190,0.08)', border:'1px solid rgba(123,63,190,0.2)', borderRadius:'4px', padding:'6px 16px', marginBottom:'16px' }}>
                <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--purple3)', letterSpacing:'3px' }}>THE MINDRENT PROCESS</span>
              </div>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'30px':'clamp(32px,4vw,52px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)', marginBottom:'14px' }}>
                How MindRent Works
              </h2>
              <p style={{ fontFamily:'var(--f-body)', fontSize:'15px', color:'var(--t2)', maxWidth:'540px', margin:'0 auto', lineHeight:'1.8' }}>
                A structured process connecting you with verified specialists in three precise phases — from discovery to expert guidance.
              </p>
            </div>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(3,1fr)', gap:'16px' }}>
            <PhaseCard n="01" icon="search" title="Discover & Filter" color="#3B82F6" delay={0}
              activities={['Browse by specialty and experience level','Filter by session format and availability','Review verified credentials and ratings']}
              outputs={['Shortlist of matched experts','Availability calendar access','Instant booking confirmation']}
            />
            <PhaseCard n="02" icon="calendar" title="Book Your Session" color="var(--gold)" delay={.12}
              activities={['Select session type: Video, Voice, or Text','Choose duration and time slot','Secure payment processing']}
              outputs={['Session confirmation and reference ID','Expert notified instantly','Reminders sent automatically']}
            />
            <PhaseCard n="03" icon="shield" title="Get Expert Help" color="var(--purple2)" delay={.24}
              activities={['Connect securely with your expert','Claude AI assists with real-time context','Session notes recorded automatically']}
              outputs={['Expert guidance delivered','Session transcript saved','Rating and review opportunity']}
            />
          </div>
        </div>
      </section>

      {/* ══ PHILOSOPHY + Commission table ══ */}
      <section style={{ position:'relative', padding:isMobile?'64px 20px':'96px 60px', background:'var(--void)', overflow:'hidden' }}>
        <StarField style={{ opacity:.4 }}/>
        <RadialGlow color="rgba(201,168,76,0.07)" size="60%" top="50%" left="50%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto', display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:isMobile?'48px':'80px', alignItems:'center' }}>
          <Reveal dir="left">
            <div>
              <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(201,168,76,0.07)', border:'1px solid rgba(201,168,76,0.18)', borderRadius:'4px', padding:'6px 16px', marginBottom:'20px' }}>
                <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'3px' }}>OUR DIFFERENCE</span>
              </div>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'28px':'clamp(30px,3.5vw,50px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)', lineHeight:1.15, marginBottom:'18px' }}>
                The Most Generous<br/><span style={{ background:'linear-gradient(135deg,var(--gold),var(--gold2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Platform Ever Built.</span>
              </h2>
              <p style={{ fontFamily:'var(--f-body)', fontSize:'15px', color:'var(--t2)', lineHeight:'1.85', marginBottom:'28px', maxWidth:'420px' }}>
                While every competitor takes 20–70% commission, MindRent takes only 3%. Experts who earn more deliver better outcomes for you.
              </p>
              <div style={{ borderLeft:'2px solid var(--gold)', paddingLeft:'18px' }}>
                <p style={{ fontFamily:'var(--f-body)', fontSize:'15px', fontStyle:'italic', color:'var(--t2)', lineHeight:'1.8' }}>"The less we take, the more our experts trust us."</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={.2}>
            <div style={{ background:'rgba(19,16,43,0.7)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'14px', padding:'32px', position:'relative', overflow:'hidden' }}>
              <DotMatrix color="rgba(201,168,76,0.06)" spacing={20}/>
              <div style={{ position:'relative', zIndex:1 }}>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t3)', letterSpacing:'3px', marginBottom:'24px' }}>PLATFORM COMMISSION RATES</div>
                {[
                  {name:'GLG Enterprise',pct:65,bar:65,c:'rgba(239,68,68,0.7)'},
                  {name:'Clarity.fm',    pct:35,bar:35,c:'rgba(239,68,68,0.5)'},
                  {name:'Fiverr',        pct:20,bar:20,c:'rgba(239,68,68,0.4)'},
                  {name:'Upwork',        pct:15,bar:15,c:'rgba(239,68,68,0.3)'},
                  {name:'MindRent',      pct:3, bar:3, c:'var(--gold)', us:true},
                ].map((p,i)=>(
                  <div key={p.name} style={{ marginBottom:'16px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'7px', alignItems:'center' }}>
                      <span style={{ fontFamily:p.us?'var(--f-head)':'var(--f-body)', fontSize:'13px', fontWeight:p.us?'700':'400', color:p.us?'var(--gold)':'var(--t3)', letterSpacing:p.us?'1.5px':'0' }}>{p.name}</span>
                      <span style={{ fontFamily:'var(--f-mono)', fontSize:'13px', fontWeight:'600', color:p.us?'var(--gold)':'var(--t3)' }}>{p.pct}%</span>
                    </div>
                    <div style={{ height:'3px', background:'rgba(255,255,255,0.05)', borderRadius:'3px', overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${p.bar}%`, background:p.c, borderRadius:'3px', animation:`lineGrow .8s ${i*.15}s ease both` }}/>
                    </div>
                  </div>
                ))}
                <div style={{ marginTop:'22px', padding:'14px 18px', background:'rgba(201,168,76,0.07)', border:'1px solid rgba(201,168,76,0.18)', borderRadius:'8px', display:'flex', alignItems:'center', gap:'10px' }}>
                  <Icon name="check" size={15} color="var(--gold)"/>
                  <span style={{ fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', letterSpacing:'1px', color:'var(--gold)' }}>MINDRENT — ONLY 3% COMMISSION. ALWAYS.</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ GHOST SYSTEM ══ */}
      <section style={{ position:'relative', padding:isMobile?'64px 20px':'96px 60px', background:'var(--panel)', overflow:'hidden' }}>
        <NeuralNet style={{ opacity:.3 }}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'2fr 3fr', gap:isMobile?'48px':'80px', alignItems:'start' }}>
              <div>
                <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(123,63,190,0.1)', border:'1px solid rgba(123,63,190,0.25)', borderRadius:'4px', padding:'6px 16px', marginBottom:'20px' }}>
                  <div style={{ width:'5px', height:'5px', borderRadius:'50%', background:'var(--purple3)', boxShadow:'0 0 8px var(--purple3)', animation:'pulseGlow 2s ease-in-out infinite' }}/>
                  <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--purple3)', letterSpacing:'3px' }}>GHOST SYSTEM</span>
                </div>
                <h2 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'28px':'clamp(30px,3.5vw,50px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)', lineHeight:1.15, marginBottom:'16px' }}>
                  Your Wisdom<br/><span style={{ background:'linear-gradient(135deg,var(--gold2),var(--purple3))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Works Forever.</span>
                </h2>
                <p style={{ fontFamily:'var(--f-body)', fontSize:'15px', color:'var(--t2)', lineHeight:'1.85', marginBottom:'28px' }}>
                  Claude AI learns from every session, building a digital model of your expertise. After 375 sessions, your Ghost goes live — earning for you 24/7.
                </p>
                <Link to="/ghost" style={{ display:'inline-flex', alignItems:'center', gap:'8px', fontFamily:'var(--f-head)', fontSize:'11px', fontWeight:'700', letterSpacing:'2px', color:'var(--gold)', border:'1px solid var(--gold-b)', padding:'12px 24px', borderRadius:'8px', textDecoration:'none', transition:'all .3s', background:'var(--gold-dim)' }}
                  onMouseEnter={e=>{e.currentTarget.style.background='rgba(201,168,76,0.15)';e.currentTarget.style.borderColor='rgba(201,168,76,0.4)';}}
                  onMouseLeave={e=>{e.currentTarget.style.background='var(--gold-dim)';e.currentTarget.style.borderColor='var(--gold-b)';}}>
                  LEARN MORE <Icon name="arrowUpRight" size={14} color="var(--gold)"/>
                </Link>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
                {[
                  {n:'01',icon:'brain',    color:'#3B82F6',       title:'AI Learns You',     body:'Every session trains a precise model of your reasoning, vocabulary, and methodology.'},
                  {n:'02',icon:'user',     color:'var(--purple2)',title:'Ghost Activates',    body:'After 375 sessions, your digital twin goes live — operating exactly as you would.'},
                  {n:'03',icon:'coin',     color:'var(--gold)',   title:'Passive Income',    body:'Your Ghost runs 24/7 sessions at your rate. You earn 97% with zero additional effort.'},
                  {n:'04',icon:'infinity', color:'var(--t2)',     title:'True Immortality',  body:'Your expertise is permanently preserved and inheritable by your family.'},
                ].map((p,i)=>(
                  <Reveal key={i} delay={i*.1}>
                    <div style={{ background:'rgba(13,10,31,0.7)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'22px', position:'relative', overflow:'hidden', transition:'all .35s' }}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=`${p.color}30`;e.currentTarget.style.background='rgba(26,23,54,0.8)';}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.07)';e.currentTarget.style.background='rgba(13,10,31,0.7)';}}>
                      <div style={{ position:'absolute',top:0,left:0,right:0,height:'1.5px',background:`linear-gradient(90deg,${p.color},transparent)` }}/>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'32px', fontWeight:'700', color:'rgba(255,255,255,0.04)', lineHeight:1, position:'absolute', top:'8px', right:'12px' }}>{p.n}</div>
                      <IconCircle name={p.icon} size={38} iconSize={16} color={p.color} bg={`${p.color}12`} border={`${p.color}20`} style={{ marginBottom:'14px' }}/>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'13px', fontWeight:'600', letterSpacing:'.5px', color:'var(--t1)', marginBottom:'8px' }}>{p.title}</div>
                      <div style={{ fontFamily:'var(--f-body)', fontSize:'12px', color:'var(--t3)', lineHeight:'1.7' }}>{p.body}</div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ TRUSTED BY — dark premium ══ */}
      <section style={{ position:'relative', background:'var(--dark)', borderTop:'1px solid rgba(255,255,255,0.04)', borderBottom:'1px solid rgba(255,255,255,0.04)', padding:'48px 60px', overflow:'hidden' }}>
        <DotMatrix color="rgba(201,168,76,0.04)" spacing={32}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto', textAlign:'center' }}>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'4px', color:'var(--t3)', marginBottom:'32px', opacity:.6 }}>TRUSTED BY PROFESSIONALS AT</div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', flexWrap:'wrap', gap:'10px 0' }}>
            {['MICROSOFT','DELOITTE','KPMG','ORACLE','SAP','SAMSUNG','CISCO','NVIDIA'].map((b,i)=>(
              <React.Fragment key={b}>
                <div style={{ fontFamily:'var(--f-head)', fontSize:'14px', fontWeight:'700', letterSpacing:'3px', color:'rgba(255,255,255,0.15)', padding:'0 32px', transition:'color .3s,text-shadow .3s', cursor:'default' }}
                  onMouseEnter={e=>{e.currentTarget.style.color='var(--gold)';e.currentTarget.style.textShadow='0 0 20px rgba(201,168,76,0.4)';}}
                  onMouseLeave={e=>{e.currentTarget.style.color='rgba(255,255,255,0.15)';e.currentTarget.style.textShadow='none';}}>
                  {b}
                </div>
                {i < 7 && <div style={{ width:'1px', height:'16px', background:'rgba(255,255,255,0.06)' }}/>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section style={{ position:'relative', padding:isMobile?'80px 20px':'120px 60px', background:'var(--void)', overflow:'hidden', textAlign:'center' }}>
        <StarField style={{ opacity:.7 }}/>
        <Aurora style={{ opacity:.8 }}/>
        <GridLines opacity={0.02} color="rgba(201,168,76,1)"/>
        <RadialGlow color="rgba(123,63,190,0.2)" size="60%" top="50%" left="50%"/>
        <RadialGlow color="rgba(201,168,76,0.12)" size="40%" top="50%" left="50%"/>
        {/* Large watermark */}
        <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontFamily:'var(--f-head)', fontSize:'clamp(60px,14vw,180px)', fontWeight:'700', color:'rgba(255,255,255,0.015)', whiteSpace:'nowrap', userSelect:'none', letterSpacing:'10px' }}>MINDRENT</div>
        <div style={{ position:'relative', zIndex:1, maxWidth:'700px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(201,168,76,0.07)', border:'1px solid rgba(201,168,76,0.18)', borderRadius:'4px', padding:'6px 16px', marginBottom:'24px' }}>
              <div style={{ width:'4px',height:'4px',borderRadius:'50%',background:'var(--gold)',boxShadow:'0 0 8px var(--gold)' }}/>
              <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'3px' }}>START TODAY</span>
            </div>
            <h2 style={{ fontFamily:'var(--f-head)', fontSize:isMobile?'36px':'clamp(40px,5.5vw,72px)', fontWeight:'700', letterSpacing:'-1px', lineHeight:1.05, color:'var(--t1)', marginBottom:'20px' }}>
              Connect With the Right<br/>
              <span style={{ background:'linear-gradient(135deg,var(--gold),var(--gold2),var(--purple3),var(--gold))', backgroundSize:'300%', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', animation:'aurora 5s ease-in-out infinite' }}>
                Expert Today.
              </span>
            </h2>
            <p style={{ fontFamily:'var(--f-body)', fontSize:isMobile?'14px':'16px', color:'var(--t2)', lineHeight:'1.85', marginBottom:'44px', maxWidth:'480px', margin:'0 auto 44px' }}>
              Doctors, lawyers, psychologists, engineers — verified specialists in 90 seconds or less.
            </p>
            <div style={{ display:'flex', flexDirection:isMobile?'column':'row', gap:'14px', justifyContent:'center', alignItems:'center' }}>
              <button onClick={()=>nav('/auth')} style={{ display:'inline-flex', alignItems:'center', gap:'10px', fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', letterSpacing:'2px', color:'#fff', background:'linear-gradient(135deg,var(--gold),var(--purple))', padding:'18px 44px', borderRadius:'8px', border:'none', cursor:'pointer', boxShadow:'0 8px 32px rgba(201,168,76,0.3),0 0 0 0 rgba(201,168,76,0)', transition:'transform .25s,box-shadow .25s', animation:'borderGlow 3s ease-in-out infinite' }}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 20px 50px rgba(123,63,190,0.5),0 0 40px rgba(201,168,76,0.2)';}}
                onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 8px 32px rgba(201,168,76,0.3)';}}>
                FIND AN EXPERT <Icon name="arrow" size={16} color="#fff"/>
              </button>
              <button onClick={()=>nav('/auth')} style={{ display:'inline-flex', alignItems:'center', gap:'10px', fontFamily:'var(--f-head)', fontSize:'11px', fontWeight:'600', letterSpacing:'2px', color:'var(--t2)', background:'rgba(255,255,255,0.04)', padding:'17px 36px', borderRadius:'8px', border:'1px solid rgba(255,255,255,0.09)', cursor:'pointer', transition:'all .25s' }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--gold-b)';e.currentTarget.style.color='var(--gold)';e.currentTarget.style.background='var(--gold-dim)';}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.09)';e.currentTarget.style.color='var(--t2)';e.currentTarget.style.background='rgba(255,255,255,0.04)';}}>
                BECOME AN EXPERT
              </button>
            </div>
            {/* Trust indicators */}
            <div style={{ display:'flex', justifyContent:'center', gap:'28px', marginTop:'48px', flexWrap:'wrap' }}>
              {[{icon:'lock',t:'SECURE'},{icon:'bolt',t:'90S RESPONSE'},{icon:'star',t:'4.9 RATING'},{icon:'globe',t:'52 COUNTRIES'}].map(x=>(
                <div key={x.t} style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                  <Icon name={x.icon} size={13} color="rgba(255,255,255,0.2)"/>
                  <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'rgba(255,255,255,0.2)', letterSpacing:'2px' }}>{x.t}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  );
}
