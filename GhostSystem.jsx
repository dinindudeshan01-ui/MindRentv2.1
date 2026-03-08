import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, IconCircle } from '../components/Icons';
import { StarField, NeuralNet, DarkHex, DotMatrix, CircuitLines, RadialGlow } from '../components/Backgrounds';

function Reveal({ children, delay=0 }) {
  const ref=useRef(null); const [v,setV]=useState(false);
  useEffect(()=>{ const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true);},{threshold:.1}); if(ref.current)obs.observe(ref.current); return()=>obs.disconnect(); },[]);
  return <div ref={ref} style={{ opacity:v?1:0, transform:v?'none':'translateY(28px)', transition:`opacity .85s ${delay}s ease,transform .85s ${delay}s ease` }}>{children}</div>;
}

const PHASES = [
  { n:'01', icon:'brain',    color:'#3B82F6',       title:'AI Learns You',     activities:['Every session analyzed and modeled by Claude AI','Your domain vocabulary and reasoning patterns captured','Clinical/legal/technical frameworks precisely mapped'], outputs:['Behavioral model continuously refined','Vocabulary index built per session','Confidence threshold tracked to 375'] },
  { n:'02', icon:'user',     color:'var(--purple2)', title:'Ghost Activates',   activities:['375 sessions milestone triggers Ghost activation','Full review of AI model accuracy and coverage','Ghost tested against real session scenarios'], outputs:['Digital twin verified and deployed','Ghost profile created on your expert page','Activation notification sent to expert'] },
  { n:'03', icon:'coin',     color:'var(--gold)',    title:'Passive Earnings',  activities:['Ghost conducts live sessions at your set rate','Handles queries within your established expertise','Flags edge cases for your manual review'], outputs:['97% commission on all Ghost sessions','Weekly earnings deposited automatically','Performance analytics dashboard access'] },
  { n:'04', icon:'infinity', color:'var(--t2)',      title:'True Immortality',  activities:['Ghost operates perpetually with no expiry date','Model updates as new knowledge is added','Family inheritance process fully documented'], outputs:['Permanent intellectual asset created','Family inheritance rights registered','Expertise preserved beyond active career'] },
];

export default function GhostSystem() {
  const nav = useNavigate();
  const [active, setActive] = useState(0);

  return (
    <div style={{ background:'var(--void)', paddingTop:'64px' }}>

      {/* Hero */}
      <section style={{ position:'relative', minHeight:'75vh', display:'flex', alignItems:'center', overflow:'hidden', background:'linear-gradient(180deg,var(--void) 0%,#0A0720 60%,var(--dark) 100%)', padding:'80px 60px' }}>
        <NeuralNet style={{ opacity:.4 }}/>
        <RadialGlow color="rgba(123,63,190,0.2)" size="65%" top="40%" left="50%"/>
        <RadialGlow color="rgba(201,168,76,0.08)" size="40%" top="60%" left="30%"/>
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'120px', background:'linear-gradient(to top,var(--dark),transparent)', zIndex:5, pointerEvents:'none' }}/>

        <div style={{ position:'relative', zIndex:10, maxWidth:'800px', margin:'0 auto', width:'100%', textAlign:'center' }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'10px', background:'rgba(123,63,190,0.1)', border:'1px solid rgba(123,63,190,0.28)', borderRadius:'4px', padding:'7px 18px', marginBottom:'28px', animation:'fadeUp .7s .2s both' }}>
            <div style={{ width:'6px',height:'6px',borderRadius:'50%',background:'var(--purple3)',boxShadow:'0 0 10px var(--purple3)',animation:'pulseGlow 2s ease-in-out infinite' }}/>
            <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--purple3)', letterSpacing:'3px' }}>GHOST SYSTEM · POWERED BY CLAUDE AI</span>
          </div>

          <h1 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(44px,6.5vw,90px)', fontWeight:'700', letterSpacing:'-2px', lineHeight:1.0, color:'var(--t1)', marginBottom:'24px', animation:'fadeUp .8s .35s both' }}>
            Your Expertise.<br/>
            <span style={{ background:'linear-gradient(135deg,var(--gold),var(--gold2),var(--purple3))', backgroundSize:'200%', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', animation:'shimmer 5s ease-in-out infinite', fontStyle:'italic' }}>
              Working Forever.
            </span>
          </h1>

          <p style={{ fontFamily:'var(--f-body)', fontSize:'17px', color:'var(--t2)', lineHeight:'1.85', maxWidth:'540px', margin:'0 auto 44px', animation:'fadeUp .8s .5s both' }}>
            The world's first platform that transforms professional expertise into a permanent, income-generating digital asset — inheritable by your family, operational 24/7.
          </p>

          <div style={{ display:'flex', gap:'14px', justifyContent:'center', flexWrap:'wrap', animation:'fadeUp .8s .65s both' }}>
            <button onClick={()=>nav('/auth')} style={{ display:'inline-flex', alignItems:'center', gap:'10px', fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', letterSpacing:'2px', color:'#fff', background:'linear-gradient(135deg,var(--gold),var(--purple))', padding:'18px 44px', borderRadius:'8px', border:'none', cursor:'pointer', boxShadow:'0 8px 32px rgba(201,168,76,0.3)', transition:'transform .2s,box-shadow .2s' }}
              onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 16px 48px rgba(123,63,190,0.45)';}}
              onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 8px 32px rgba(201,168,76,0.3)';}}>
              BECOME A GHOST EXPERT <Icon name="arrowUpRight" size={16} color="#fff"/>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Phase Explorer */}
      <section style={{ position:'relative', padding:'96px 60px', background:'var(--panel)', overflow:'hidden' }}>
        <CircuitLines opacity={.05}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1100px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ textAlign:'center', marginBottom:'64px' }}>
              <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(201,168,76,0.07)', border:'1px solid rgba(201,168,76,0.18)', borderRadius:'4px', padding:'6px 16px', marginBottom:'16px' }}>
                <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'3px' }}>THE GHOST PROCESS_</span>
              </div>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(30px,4vw,52px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)' }}>
                From Sessions to <span style={{ background:'linear-gradient(135deg,var(--gold2),var(--purple3))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Immortality</span>
              </h2>
            </div>
          </Reveal>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'32px', alignItems:'start' }}>
            {/* Phase selector — matches reference "Phase 01 Initial Assessments" style */}
            <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
              {PHASES.map((p,i)=>(
                <Reveal key={i} delay={i*.1}>
                  <div onClick={()=>setActive(i)} style={{ display:'flex', alignItems:'center', gap:'16px', background:active===i?'rgba(26,23,54,0.9)':'rgba(13,10,31,0.5)', border:`1px solid ${active===i?`${p.color}30`:'rgba(255,255,255,0.06)'}`, borderRadius:'10px', padding:'18px 20px', cursor:'pointer', transition:'all .3s', boxShadow:active===i?`0 8px 32px rgba(0,0,0,0.4)`:'none' }}>
                    <div style={{ flexShrink:0 }}>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'10px', letterSpacing:'2px', color:'var(--t3)', lineHeight:1, marginBottom:'1px' }}>Phase</div>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'32px', fontWeight:'700', lineHeight:.9, color:active===i?`${p.color}25`:'rgba(255,255,255,0.04)', transition:'color .3s' }}>{p.n}</div>
                    </div>
                    <IconCircle name={p.icon} size={44} iconSize={18} color={active===i?p.color:'rgba(255,255,255,0.2)'} bg={active===i?`${p.color}12`:'rgba(255,255,255,0.03)'} border={active===i?`${p.color}25`:'rgba(255,255,255,0.05)'} animated={active===i} style={{ transition:'all .3s' }}/>
                    <div style={{ flex:1 }}>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'16px', fontWeight:'600', letterSpacing:'.5px', color:active===i?'var(--t1)':'var(--t2)', transition:'color .3s' }}>{p.title}</div>
                    </div>
                    {active===i && <div style={{ width:'6px',height:'6px',borderRadius:'50%',background:p.color,boxShadow:`0 0 10px ${p.color}`,flexShrink:0 }}/>}
                  </div>
                </Reveal>
              ))}
            </div>

            {/* Detail panel — matches reference "ACTIVITIES_ / OUTPUT_" layout */}
            <Reveal delay={.2}>
              <div key={active} style={{ background:'rgba(13,10,31,0.8)', backdropFilter:'blur(20px)', border:`1px solid ${PHASES[active].color}20`, borderRadius:'14px', overflow:'hidden', animation:'fadeIn .35s ease', boxShadow:'0 20px 60px rgba(0,0,0,0.4)' }}>
                <div style={{ height:'2px', background:`linear-gradient(90deg,${PHASES[active].color},transparent)` }}/>
                <div style={{ padding:'28px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'24px' }}>
                    <IconCircle name={PHASES[active].icon} size={52} iconSize={22} color={PHASES[active].color} bg={`${PHASES[active].color}15`} border={`${PHASES[active].color}25`} animated/>
                    <div>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'10px', letterSpacing:'2px', color:'var(--t3)', marginBottom:'3px' }}>Phase {PHASES[active].n}</div>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'22px', fontWeight:'700', letterSpacing:'.5px', color:'var(--t1)' }}>{PHASES[active].title}</div>
                    </div>
                  </div>
                  {/* Activities */}
                  <div style={{ marginBottom:'16px' }}>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'2.5px', color:PHASES[active].color, marginBottom:'12px', opacity:.8 }}>ACTIVITIES_</div>
                    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'8px', padding:'14px 16px' }}>
                      <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'9px' }}>
                        {PHASES[active].activities.map((a,j)=>(
                          <li key={j} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                            <div style={{ width:'4px',height:'4px',borderRadius:'50%',background:PHASES[active].color,flexShrink:0,marginTop:'6px',opacity:.7 }}/>
                            <span style={{ fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t2)', lineHeight:'1.65' }}>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {/* Dot separator */}
                  <div style={{ display:'flex', justifyContent:'center', padding:'8px 0' }}>
                    <div style={{ width:'6px',height:'6px',borderRadius:'50%',background:`${PHASES[active].color}50`,boxShadow:`0 0 8px ${PHASES[active].color}` }}/>
                  </div>
                  {/* Output */}
                  <div>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'2.5px', color:'var(--t3)', marginBottom:'12px' }}>OUTPUT_</div>
                    <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'8px', padding:'14px 16px' }}>
                      <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'9px' }}>
                        {PHASES[active].outputs.map((o,j)=>(
                          <li key={j} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                            <Icon name="check" size={11} color={PHASES[active].color} style={{ flexShrink:0, marginTop:'3px' }}/>
                            <span style={{ fontFamily:'var(--f-body)', fontSize:'12px', color:'var(--t3)', lineHeight:'1.65' }}>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Stats — 3 columns like reference */}
      <section style={{ position:'relative', padding:'80px 60px', background:'var(--dark)', overflow:'hidden' }}>
        <DarkHex opacity={.04}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'900px', margin:'0 auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'2px', background:'rgba(255,255,255,0.04)', borderRadius:'14px', overflow:'hidden', border:'1px solid rgba(255,255,255,0.06)' }}>
            {[
              { icon:'chart',    val:'375',  label:'Sessions to Unlock', sub:'MILESTONE TARGET' },
              { icon:'coin',     val:'97%',  label:'Commission Retained', sub:'INDUSTRY RECORD' },
              { icon:'infinity', val:'∞',    label:'Earning Potential',    sub:'NO EXPIRY · NO LIMITS' },
            ].map((s,i)=>(
              <Reveal key={i} delay={i*.12}>
                <div style={{ padding:'48px 32px', textAlign:'center', position:'relative', overflow:'hidden', transition:'background .3s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.04)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <div style={{ position:'absolute',top:0,left:0,right:0,height:'1px',background:i===0?'linear-gradient(90deg,transparent,var(--gold),transparent)':i===1?'linear-gradient(90deg,transparent,var(--purple2),transparent)':'linear-gradient(90deg,transparent,var(--t3),transparent)' }}/>
                  <IconCircle name={s.icon} size={48} iconSize={20} color='var(--gold)' bg='rgba(201,168,76,0.08)' border='rgba(201,168,76,0.18)' style={{ margin:'0 auto 18px' }}/>
                  <div style={{ fontFamily:'var(--f-head)', fontSize:'54px', fontWeight:'700', letterSpacing:'-1px', background:'linear-gradient(135deg,var(--gold),var(--gold2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', lineHeight:1, marginBottom:'10px' }}>{s.val}</div>
                  <div style={{ fontFamily:'var(--f-head)', fontSize:'13px', fontWeight:'600', letterSpacing:'1px', color:'var(--t2)', marginBottom:'4px' }}>{s.label}</div>
                  <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'2px' }}>{s.sub}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:'96px 60px', textAlign:'center', position:'relative', overflow:'hidden', background:'var(--void)' }}>
        <StarField style={{ opacity:.5 }}/>
        <RadialGlow color="rgba(123,63,190,0.18)" size="55%" top="50%" left="50%"/>
        <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontFamily:'var(--f-head)', fontSize:'clamp(60px,14vw,180px)', fontWeight:'700', color:'rgba(255,255,255,0.02)', whiteSpace:'nowrap', letterSpacing:'10px', userSelect:'none' }}>GHOST</div>
        <Reveal>
          <div style={{ position:'relative', zIndex:1 }}>
            <h2 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(32px,5vw,70px)', fontWeight:'700', letterSpacing:'-1px', lineHeight:1.05, color:'var(--t1)', marginBottom:'18px' }}>
              Start Building Your<br/>
              <span style={{ background:'linear-gradient(135deg,var(--gold),var(--gold2),var(--purple3))', backgroundSize:'200%', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', animation:'shimmer 5s ease-in-out infinite', fontStyle:'italic' }}>
                Ghost Today.
              </span>
            </h2>
            <p style={{ fontFamily:'var(--f-body)', fontSize:'16px', color:'var(--t2)', maxWidth:'460px', margin:'0 auto 36px', lineHeight:'1.85' }}>
              Every session brings you closer to a permanent passive income stream. The earlier you start, the sooner your Ghost activates.
            </p>
            <button onClick={()=>nav('/auth')} style={{ display:'inline-flex', alignItems:'center', gap:'10px', fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', letterSpacing:'2px', color:'#fff', background:'linear-gradient(135deg,var(--gold),var(--purple))', padding:'18px 48px', borderRadius:'8px', border:'none', cursor:'pointer', boxShadow:'0 8px 32px rgba(201,168,76,0.3)', transition:'transform .2s,box-shadow .2s' }}
              onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 16px 48px rgba(123,63,190,0.45)';}}
              onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 8px 32px rgba(201,168,76,0.3)';}}>
              JOIN AS AN EXPERT <Icon name="arrow" size={16} color="#fff"/>
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
