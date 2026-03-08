import React, { useState, useRef, useEffect } from 'react';
import ExpertCard from '../components/ExpertCard';
import { Icon } from '../components/Icons';
import { StarField, DarkHex, DotMatrix, NeuralNet, RadialGlow, Aurora, GridLines } from '../components/Backgrounds';
import { getApprovedExperts } from '../firebase';

const STATIC = [
  { id:'1', name:'Dr. Priya Nair',       initials:'PN', specialty:'Cardiology',           experience:'22 yrs', rate:85,  rating:'4.9', sessions:'1,240', badge:'Top Expert', online:true,  category:'Medicine' },
  { id:'2', name:'Rohan Fernando',        initials:'RF', specialty:'Corporate Law',        experience:'18 yrs', rate:95,  rating:'4.8', sessions:'980',   badge:'Verified',   online:true,  category:'Legal' },
  { id:'3', name:'Dr. Amara Silva',       initials:'AS', specialty:'Clinical Psychology',  experience:'15 yrs', rate:70,  rating:'5.0', sessions:'2,100', badge:'Top Rated',  online:false, category:'Psychology' },
  { id:'4', name:'Kasun Perera',          initials:'KP', specialty:'Software Architecture',experience:'12 yrs', rate:60,  rating:'4.9', sessions:'760',   badge:'Verified',   online:true,  category:'Technology' },
  { id:'5', name:'Dr. Nimal Jayasuriya', initials:'NJ', specialty:'General Medicine',     experience:'20 yrs', rate:65,  rating:'4.7', sessions:'3,400', badge:'Verified',   online:true,  category:'Medicine' },
  { id:'6', name:'Chamari Wickrama',     initials:'CW', specialty:'Financial Advisory',   experience:'14 yrs', rate:75,  rating:'4.8', sessions:'890',   badge:'Top Expert', online:false, category:'Finance' },
  { id:'7', name:'Dr. Saman Kumara',     initials:'SK', specialty:'Neurology',            experience:'17 yrs', rate:90,  rating:'4.9', sessions:'1,100', badge:'Verified',   online:true,  category:'Medicine' },
  { id:'8', name:'Nilufar Hassan',       initials:'NH', specialty:'Tax Law',              experience:'11 yrs', rate:80,  rating:'4.7', sessions:'620',   badge:'Verified',   online:false, category:'Legal' },
];

const CATS = ['All','Medicine','Legal','Psychology','Technology','Finance','Education','Business','Creative'];

function useReveal() {
  const ref = useRef(null); const [v,setV] = useState(false);
  useEffect(()=>{ const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true);},{threshold:.1}); if(ref.current)obs.observe(ref.current); return()=>obs.disconnect(); },[]);
  return [ref,v];
}

export default function Experts() {
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('rating');
  const [allExperts, setAllExperts] = useState(STATIC);
  const [loadingExperts, setLoadingExperts] = useState(true);
  const [hRef, hVis] = useReveal();

  useEffect(()=>{
    getApprovedExperts().then(real => {
      if (real && real.length > 0) {
        const normalised = real.map(e => ({
          ...e,
          initials: (e.name||'').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),
          experience: e.experience ? `${e.experience} yrs` : '—',
          sessions: e.reviewCount ? e.reviewCount.toLocaleString() : '0',
          badge: e.badge || 'Verified',
          category: e.category || 'Other',
        }));
        setAllExperts(normalised); // real experts only — no static duplicates
      }
      // else: keep STATIC fallback already in state
      setLoadingExperts(false);
    });
  },[]);

  const filtered = allExperts
    .filter(e => cat==='All' || e.category===cat)
    .filter(e => !query || e.name.toLowerCase().includes(query.toLowerCase()) || e.specialty.toLowerCase().includes(query.toLowerCase()))
    .sort((a,b) => sort==='rating' ? parseFloat(b.rating)-parseFloat(a.rating)
      : sort==='rate' ? (parseFloat(a.rate)||0)-(parseFloat(b.rate)||0)
      : parseInt((String(b.sessions||'0')).replace(/,/g,''))-parseInt((String(a.sessions||'0')).replace(/,/g,'')));

  const onlineCount = allExperts.filter(e=>e.online).length;

  return (
    <div style={{ background:'var(--void)', minHeight:'100vh', paddingTop:'64px' }}>

      {/* ── Header with star field ── */}
      <div style={{ position:'relative', background:'linear-gradient(180deg,var(--void) 0%,#0A0720 100%)', padding:'64px 60px 56px', overflow:'hidden' }}>
        <StarField style={{ opacity:.6 }}/>
        <Aurora style={{ opacity:.7 }}/>
        <GridLines opacity={0.02} color="rgba(123,63,190,1)"/>
        <RadialGlow color="rgba(123,63,190,0.15)" size="60%" top="50%" left="60%"/>
        <RadialGlow color="rgba(123,63,190,0.15)" size="60%" top="50%" left="60%"/>
        <div ref={hRef} style={{ position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto', opacity:hVis?1:0, transform:hVis?'none':'translateY(24px)', transition:'all .8s ease' }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(16,185,129,0.07)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:'4px', padding:'6px 16px', marginBottom:'20px' }}>
            <div style={{ width:'5px',height:'5px',borderRadius:'50%',background:'#10B981',boxShadow:'0 0 8px #10B981',animation:'pulseGlow 2s ease-in-out infinite' }}/>
            <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'#10B981', letterSpacing:'2.5px' }}>{onlineCount} EXPERTS ONLINE NOW</span>
          </div>
          <h1 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(36px,5vw,64px)', fontWeight:'700', letterSpacing:'-1px', color:'var(--t1)', marginBottom:'14px' }}>
            Find Your <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Perfect Expert</span>
          </h1>
          <p style={{ fontFamily:'var(--f-body)', fontSize:'16px', color:'var(--t2)', maxWidth:'480px', lineHeight:'1.85' }}>
            Verified specialists across medicine, law, technology, finance and more. Book instantly, connect in 90 seconds.
          </p>
        </div>
      </div>

      {/* ── Sticky filter bar ── */}
      <div style={{ position:'sticky', top:'64px', zIndex:100, background:'rgba(7,5,15,0.97)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(255,255,255,0.06)', padding:'14px 60px' }}>
        <div style={{ maxWidth:'1200px', margin:'0 auto' }}>
          <div style={{ display:'flex', gap:'12px', alignItems:'center', flexWrap:'wrap', marginBottom:'10px' }}>
            {/* Search */}
            <div style={{ flex:1, minWidth:'200px', position:'relative', display:'flex', alignItems:'center' }}>
              <div style={{ position:'absolute', left:'14px', color:'var(--t3)', pointerEvents:'none' }}><Icon name="search" size={13}/></div>
              <input value={query} onChange={e=>setQuery(e.target.value)}
                placeholder="Search name or specialty..."
                style={{ width:'100%', paddingLeft:'38px', paddingRight:'16px', paddingTop:'10px', paddingBottom:'10px', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'8px', fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t1)', background:'rgba(255,255,255,0.04)', outline:'none' }}/>
            </div>
            {/* Sort */}
            <select value={sort} onChange={e=>setSort(e.target.value)} style={{ padding:'10px 14px', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'8px', fontFamily:'var(--f-mono)', fontSize:'10px', letterSpacing:'1px', color:'var(--t2)', background:'rgba(255,255,255,0.04)', outline:'none', cursor:'pointer' }}>
              <option value="rating">TOP RATED</option>
              <option value="sessions">MOST SESSIONS</option>
              <option value="rate">LOWEST RATE</option>
            </select>
          </div>
          {/* Category chips */}
          <div style={{ display:'flex', gap:'6px', overflowX:'auto', paddingBottom:'2px' }}>
            {CATS.map(c=>(
              <button key={c} onClick={()=>setCat(c)} style={{ fontFamily:'var(--f-mono)', fontSize:'9px', fontWeight:'600', letterSpacing:'1.5px', color:cat===c?'#fff':'var(--t3)', background:cat===c?'linear-gradient(135deg,var(--gold),var(--purple))':'transparent', border:`1px solid ${cat===c?'transparent':'rgba(255,255,255,0.07)'}`, padding:'7px 16px', borderRadius:'5px', cursor:'pointer', whiteSpace:'nowrap', flexShrink:0, transition:'all .2s', boxShadow:cat===c?'0 4px 16px rgba(201,168,76,0.25)':'none' }}>
                {c.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <div style={{ maxWidth:'1200px', margin:'0 auto', padding:'36px 60px 80px' }}>
        <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'3px', marginBottom:'20px' }}>
          {filtered.length} EXPERT{filtered.length!==1?'S':''} FOUND
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'100px 20px' }}>
            <div style={{ width:'56px', height:'56px', borderRadius:'50%', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <Icon name="search" size={22} color="var(--t3)"/>
            </div>
            <div style={{ fontFamily:'var(--f-head)', fontSize:'22px', fontWeight:'600', letterSpacing:'1px', color:'var(--t2)', marginBottom:'8px' }}>NO EXPERTS FOUND</div>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:'11px', color:'var(--t3)', letterSpacing:'1.5px' }}>TRY ADJUSTING YOUR FILTERS</div>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))', gap:'12px' }}>
            {filtered.map((e,i)=>(
              <div key={e.id} style={{ opacity:0, animation:`fadeUp .6s ${i*.06}s forwards` }}>
                <ExpertCard expert={e}/>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
