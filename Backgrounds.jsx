import React, { useEffect, useRef } from 'react';

/* ── STAR FIELD CANVAS ── */
export function StarField({ style={} }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    let W, H, raf, stars = [];
    const resize = () => {
      W = c.width = c.offsetWidth; H = c.height = c.offsetHeight;
      stars = Array.from({length:180}, () => ({
        x: Math.random()*W, y: Math.random()*H,
        r: Math.random()*1.2+.2,
        o: Math.random()*.8+.1,
        speed: Math.random()*.4+.1,
        twinkle: Math.random()*Math.PI*2,
      }));
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      stars.forEach(s => {
        s.twinkle += .015;
        const alpha = s.o * (.6 + .4*Math.sin(s.twinkle));
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`; ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} style={{ position:'absolute',inset:0,width:'100%',height:'100%',...style }}/>;
}

/* ── GLOBE GLOW SVG ── */
export function GlobeGlow() {
  return (
    <svg viewBox="0 0 800 500" style={{ position:'absolute',bottom:0,left:'50%',transform:'translateX(-50%)',width:'110%',maxWidth:'900px',pointerEvents:'none' }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="globeAtmo" cx="50%" cy="80%" r="55%">
          <stop offset="0%" stopColor="rgba(59,130,246,0.55)"/>
          <stop offset="40%" stopColor="rgba(59,130,246,0.15)"/>
          <stop offset="100%" stopColor="rgba(59,130,246,0)"/>
        </radialGradient>
        <radialGradient id="globeSurface" cx="50%" cy="70%" r="45%">
          <stop offset="0%" stopColor="rgba(123,63,190,0.3)"/>
          <stop offset="60%" stopColor="rgba(59,130,246,0.15)"/>
          <stop offset="100%" stopColor="rgba(59,130,246,0)"/>
        </radialGradient>
        <radialGradient id="horizonGlow" cx="50%" cy="100%" r="50%">
          <stop offset="0%" stopColor="rgba(59,130,246,0.6)"/>
          <stop offset="50%" stopColor="rgba(123,63,190,0.2)"/>
          <stop offset="100%" stopColor="rgba(59,130,246,0)"/>
        </radialGradient>
      </defs>
      {/* Atmosphere ring */}
      <ellipse cx="400" cy="480" rx="390" ry="80" fill="url(#globeAtmo)"/>
      {/* Planet surface arc */}
      <path d="M 10 480 Q 400 180 790 480" fill="none" stroke="rgba(59,130,246,0.4)" strokeWidth="1.5"/>
      <path d="M 10 480 Q 400 180 790 480" fill="url(#globeSurface)" opacity="0.7"/>
      {/* Horizon glow */}
      <ellipse cx="400" cy="480" rx="360" ry="40" fill="url(#horizonGlow)"/>
      {/* City lights dots */}
      {[[180,420],[240,400],[320,385],[360,378],[410,370],[460,375],[510,388],[560,400],[600,415],[280,410],[340,395],[440,382],[490,392]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r={Math.random()>.5?1.5:1} fill="rgba(255,220,100,0.7)"/>
      ))}
      {/* Latitude lines */}
      {[40,60,80].map((o,i)=>(
        <ellipse key={i} cx="400" cy={480-o} rx={380-(i*30)} ry={8+(i*2)} fill="none" stroke="rgba(59,130,246,0.08)" strokeWidth=".8"/>
      ))}
    </svg>
  );
}

/* ── DARK HEXAGONAL PATTERN ── */
export function DarkHex({ opacity=0.06, color='rgba(201,168,76,1)' }) {
  return (
    <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%',overflow:'hidden',opacity }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id={`dhex_${opacity}`} x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
          <polygon points="30,2 58,17 58,47 30,62 2,47 2,17" fill="none" stroke={color} strokeWidth=".8"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#dhex_${opacity})`}/>
    </svg>
  );
}

/* ── DOT MATRIX ── */
export function DotMatrix({ color='rgba(201,168,76,0.18)', spacing=30 }) {
  return (
    <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%',overflow:'hidden' }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id={`dm_${spacing}`} x="0" y="0" width={spacing} height={spacing} patternUnits="userSpaceOnUse">
          <circle cx={spacing/2} cy={spacing/2} r=".9" fill={color}/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#dm_${spacing})`}/>
    </svg>
  );
}

/* ── CIRCUIT LINES ── */
export function CircuitLines({ opacity=0.08 }) {
  return (
    <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%',overflow:'hidden',opacity }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="circ" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M10 10 h25 v15 h30 v-10 h25 M10 10 v25 h10 v20 h20 M70 60 v25 h-15 v15 M50 0 v10 M0 50 h10 M100 30 h-10 v20" fill="none" stroke="rgba(123,63,190,0.9)" strokeWidth=".8"/>
          <circle cx="10" cy="10" r="2.5" fill="rgba(201,168,76,0.7)"/>
          <circle cx="65" cy="15" r="2" fill="rgba(123,63,190,0.6)"/>
          <circle cx="55" cy="80" r="2" fill="rgba(201,168,76,0.5)"/>
          <circle cx="70" cy="60" r="2.5" fill="rgba(123,63,190,0.5)"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#circ)"/>
    </svg>
  );
}

/* ── DIAGONAL SCAN LINES ── */
export function ScanLines({ opacity=0.04 }) {
  return (
    <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%',overflow:'hidden',opacity,pointerEvents:'none' }}>
      <defs>
        <pattern id="scan" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="4" y2="4" stroke="white" strokeWidth=".5"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#scan)"/>
    </svg>
  );
}

/* ── RADIAL GLOW ── */
export function RadialGlow({ color='rgba(123,63,190,0.25)', size='60%', top='50%', left='50%', style={} }) {
  return (
    <div style={{ position:'absolute', top, left, transform:'translate(-50%,-50%)', width:size, paddingBottom:size, borderRadius:'50%', background:`radial-gradient(circle,${color} 0%,transparent 70%)`, pointerEvents:'none', ...style }}/>
  );
}

/* ── ANIMATED NEURAL NETWORK ── */
export function NeuralNet({ style={} }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    let W, H, raf, nodes=[], mouse={x:-999,y:-999};
    const N=55, D=130;
    const resize = () => {
      W=c.width=c.offsetWidth; H=c.height=c.offsetHeight;
      nodes = Array.from({length:N},()=>({ x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.3, vy:(Math.random()-.5)*.3, gold:Math.random()<.3 }));
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    c.parentElement?.addEventListener('mousemove',e=>{ const r=c.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; });
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      nodes.forEach(n=>{ n.x+=n.vx; n.y+=n.vy; if(n.x<0||n.x>W)n.vx*=-1; if(n.y<0||n.y>H)n.vy*=-1; });
      for(let i=0;i<nodes.length;i++){
        for(let j=i+1;j<nodes.length;j++){
          const dx=nodes[i].x-nodes[j].x, dy=nodes[i].y-nodes[j].y, d=Math.sqrt(dx*dx+dy*dy);
          if(d<D){ const a=(1-d/D)*.35;
            ctx.beginPath(); ctx.moveTo(nodes[i].x,nodes[i].y); ctx.lineTo(nodes[j].x,nodes[j].y);
            ctx.strokeStyle=(nodes[i].gold||nodes[j].gold)?`rgba(201,168,76,${a})`:`rgba(123,63,190,${a*.8})`;
            ctx.lineWidth=.5; ctx.stroke();
          }
        }
        const dm=Math.hypot(nodes[i].x-mouse.x,nodes[i].y-mouse.y);
        if(dm<100){ ctx.beginPath(); ctx.moveTo(nodes[i].x,nodes[i].y); ctx.lineTo(mouse.x,mouse.y); ctx.strokeStyle=`rgba(201,168,76,${(1-dm/100)*.5})`; ctx.lineWidth=.7; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(nodes[i].x,nodes[i].y,nodes[i].gold?1.5:1,0,Math.PI*2);
        ctx.fillStyle=nodes[i].gold?'rgba(201,168,76,.9)':'rgba(123,63,190,.75)'; ctx.fill();
      }
      raf=requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  },[]);
  return <canvas ref={ref} style={{ position:'absolute',inset:0,width:'100%',height:'100%',...style }}/>;
}

// ── AURORA — animated ambient background for hero sections
export function Aurora({ style={} }) {
  return (
    <div style={{
      position:'absolute', inset:0, overflow:'hidden', zIndex:0, pointerEvents:'none', ...style
    }}>
      <div style={{
        position:'absolute', top:'-30%', left:'-20%', width:'80%', height:'80%',
        background:'radial-gradient(ellipse at center,rgba(123,63,190,0.18) 0%,transparent 70%)',
        animation:'floatUp 14s ease-in-out infinite',
      }}/>
      <div style={{
        position:'absolute', top:'10%', right:'-15%', width:'70%', height:'70%',
        background:'radial-gradient(ellipse at center,rgba(201,168,76,0.12) 0%,transparent 70%)',
        animation:'floatUp 18s 3s ease-in-out infinite',
      }}/>
      <div style={{
        position:'absolute', bottom:'-20%', left:'20%', width:'60%', height:'60%',
        background:'radial-gradient(ellipse at center,rgba(59,130,246,0.10) 0%,transparent 70%)',
        animation:'floatUp 22s 6s ease-in-out infinite',
      }}/>
    </div>
  );
}

// ── GRID LINES — subtle perspective grid
export function GridLines({ opacity=0.04, color='rgba(201,168,76,1)' }) {
  return (
    <div style={{
      position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden',
      backgroundImage:`linear-gradient(${color.replace('1)',`${opacity})`)}) 1px, transparent 1px),
                       linear-gradient(90deg,${color.replace('1)',`${opacity})`)}) 1px, transparent 1px)`,
      backgroundSize:'60px 60px',
    }}/>
  );
}

// ── NOISE GRAIN — film grain texture for depth
export function NoiseGrain({ opacity=0.03 }) {
  return (
    <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%',zIndex:0,pointerEvents:'none',opacity }} preserveAspectRatio="xMidYMid slice">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" opacity="1"/>
    </svg>
  );
}

// ── CORNER ACCENT — geometric corner decoration
export function CornerAccent({ top, right, left, bottom, color='var(--gold)', size=80, opacity=0.2 }) {
  const style = { position:'absolute', zIndex:1, pointerEvents:'none', opacity, top, right, left, bottom };
  return (
    <svg width={size} height={size} style={style} viewBox="0 0 80 80" fill="none">
      <path d={top!==undefined&&left!==undefined ? "M0 40 L0 0 L40 0" : top!==undefined ? "M80 40 L80 0 L40 0" : left!==undefined ? "M0 40 L0 80 L40 80" : "M80 40 L80 80 L40 80"}
        stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
