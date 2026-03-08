import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, IconCircle } from '../components/Icons';
import { StarField, DarkHex, DotMatrix, CircuitLines, RadialGlow } from '../components/Backgrounds';

function Reveal({ children, delay=0 }) {
  const ref=useRef(null); const [v,setV]=useState(false);
  useEffect(()=>{ const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true);},{threshold:.1}); if(ref.current)obs.observe(ref.current); return()=>obs.disconnect(); },[]);
  return <div ref={ref} style={{ opacity:v?1:0, transform:v?'none':'translateY(28px)', transition:`opacity .85s ${delay}s ease,transform .85s ${delay}s ease` }}>{children}</div>;
}

const FAQS = [
  { q:'How quickly can I connect with an expert?', a:'Online experts connect in under 90 seconds. For scheduled sessions, choose from 14 days of available time slots.' },
  { q:'What session formats are available?', a:'Video calls, voice calls, and text chat. All formats are end-to-end encrypted for maximum privacy.' },
  { q:'How are experts verified?', a:'Every expert undergoes identity verification, professional credential checks, and ongoing performance monitoring based on verified session ratings.' },
  { q:'Are there any subscription fees?', a:'No subscriptions, no hidden fees. Create an account free. Pay only for sessions you book.' },
  { q:'What if I\'m not satisfied?', a:'Contact us within 24 hours. We offer refunds or complimentary re-sessions for unsatisfactory experiences.' },
  { q:'Why do experts earn 97%?', a:'Experts who earn more are more motivated and deliver better outcomes. A 3% platform fee covers all operations and continuous improvement.' },
];

export default function HowItWorks() {
  const nav = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div style={{ background:'var(--void)', paddingTop:'64px' }}>

      {/* Header */}
      <div style={{ position:'relative', background:'linear-gradient(180deg,var(--void) 0%,#0A0720 100%)', padding:'72px 60px 64px', textAlign:'center', overflow:'hidden' }}>
        <StarField style={{ opacity:.6 }}/>
        <DarkHex opacity={.03}/>
        <RadialGlow color="rgba(201,168,76,0.1)" size="50%" top="50%" left="50%"/>
        <Reveal>
          <div style={{ position:'relative', zIndex:1 }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(123,63,190,0.08)', border:'1px solid rgba(123,63,190,0.22)', borderRadius:'4px', padding:'6px 16px', marginBottom:'20px' }}>
              <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--purple3)', letterSpacing:'3px' }}>METHODOLOGY</span>
            </div>
            <h1 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(36px,5vw,68px)', fontWeight:'700', letterSpacing:'-1px', color:'var(--t1)', marginBottom:'16px' }}>
              How <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>MindRent</span> Works
            </h1>
            <p style={{ fontFamily:'var(--f-body)', fontSize:'16px', color:'var(--t2)', maxWidth:'480px', margin:'0 auto', lineHeight:'1.85' }}>
              No subscriptions. No intermediaries. No gatekeepers. Just you and the world's best verified experts.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Process — Phase 01/02/03/04 exact reference style */}
      <section style={{ position:'relative', padding:'96px 60px', background:'var(--dark)', overflow:'hidden' }}>
        <DotMatrix color="rgba(123,63,190,0.08)" spacing={30}/>
        <RadialGlow color="rgba(201,168,76,0.07)" size="50%" top="50%" left="70%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1100px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'3px', marginBottom:'52px', textAlign:'center' }}>THE PROCESS_</div>
          </Reveal>
          {[
            { n:'01', icon:'search',   color:'#3B82F6',       title:'Search & Discover',  activities:['Filter by specialty, experience level, and session format','Review verified credentials, badges, and real session ratings','Check availability for immediate or scheduled sessions'], outputs:['Shortlist of matched experts','Availability calendar access','Instant booking confirmation'] },
            { n:'02', icon:'calendar', color:'var(--gold)',   title:'Book Your Session',  activities:['Select session type: Video, Voice, or Text','Choose duration from 30 min to 3 hours','Secure payment processing — no hidden fees'], outputs:['Session confirmation with reference ID','Expert notified immediately','Automated reminders via email'] },
            { n:'03', icon:'video',    color:'var(--purple2)',title:'Session in Progress', activities:['Connect securely with your expert in one click','Claude AI assists with real-time context and research','Expert works with full focus on your specific query'], outputs:['Expert guidance delivered','Session transcript automatically saved','Claude AI notes shared with both parties'] },
            { n:'04', icon:'star',     color:'var(--gold2)',  title:'Rate & Continue',    activities:['Leave a verified rating and detailed written review','Build an ongoing relationship with experts you value','Return anytime — session history is always accessible'], outputs:['Verified review added to expert profile','Access to session notes and AI summary','Priority booking for returning clients'] },
          ].map((s,i)=>(
            <Reveal key={i} delay={i*.1}>
              <div style={{ display:'grid', gridTemplateColumns:'80px 1fr', gap:'32px', alignItems:'start', marginTop:i>0?'0':'0', paddingTop:i>0?'48px':'0', paddingBottom:'48px', borderBottom:i<3?'1px solid rgba(255,255,255,0.05)':'none', marginBottom:i<3?'0':'0', position:'relative' }}>
                {/* Step number + icon col */}
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0', paddingTop:'4px' }}>
                  <div style={{ position:'relative' }}>
                    <IconCircle name={s.icon} size={60} iconSize={22} color={s.color} bg={`${s.color}15`} border={`${s.color}25`} animated/>
                  </div>
                  {i<3 && <div style={{ width:'1px', height:'48px', background:`linear-gradient(to bottom,${s.color}30,transparent)` }}/>}
                </div>
                {/* Content */}
                <div>
                  <div style={{ display:'flex', alignItems:'baseline', gap:'14px', marginBottom:'18px', flexWrap:'wrap' }}>
                    <div>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'11px', letterSpacing:'2px', color:'var(--t3)', lineHeight:1 }}>Phase</div>
                      <div style={{ fontFamily:'var(--f-head)', fontSize:'40px', fontWeight:'700', letterSpacing:'-1px', color:'rgba(255,255,255,0.07)', lineHeight:.9 }}>{s.n}</div>
                    </div>
                    <div style={{ fontFamily:'var(--f-head)', fontSize:'24px', fontWeight:'700', letterSpacing:'0.5px', color:'var(--t1)' }}>{s.title}</div>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                    {/* Activities */}
                    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'10px', padding:'18px 20px' }}>
                      <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'2.5px', color:`${s.color}`, marginBottom:'14px', opacity:.8 }}>ACTIVITIES_</div>
                      <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'9px' }}>
                        {s.activities.map((a,j)=>(
                          <li key={j} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                            <div style={{ width:'4px',height:'4px',borderRadius:'50%',background:`${s.color}80`,flexShrink:0,marginTop:'6px' }}/>
                            <span style={{ fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t2)', lineHeight:'1.65' }}>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {/* Outputs */}
                    <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'10px', padding:'18px 20px' }}>
                      <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', letterSpacing:'2.5px', color:'var(--t3)', marginBottom:'14px' }}>OUTPUT_</div>
                      <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'9px' }}>
                        {s.outputs.map((o,j)=>(
                          <li key={j} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                            <Icon name="check" size={12} color={s.color} style={{ flexShrink:0, marginTop:'2px' }}/>
                            <span style={{ fontFamily:'var(--f-body)', fontSize:'12px', color:'var(--t3)', lineHeight:'1.65' }}>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Session formats — circle icons like reference image 3 */}
      <section style={{ position:'relative', padding:'96px 60px', background:'var(--panel)', overflow:'hidden' }}>
        <CircuitLines opacity={.07}/>
        <RadialGlow color="rgba(123,63,190,0.12)" size="60%" top="50%" left="50%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1100px', margin:'0 auto', textAlign:'center' }}>
          <Reveal>
            <div style={{ marginBottom:'60px' }}>
              <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'3px', marginBottom:'16px' }}>SESSION FORMATS_</div>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(28px,4vw,50px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)' }}>
                Choose Your <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Format</span>
              </h2>
            </div>
          </Reveal>
          {/* Big circle icons row — exactly like reference image 3 */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'40px', maxWidth:'800px', margin:'0 auto 60px' }}>
            {[
              { icon:'video', color:'var(--gold)',     title:'Video Call',  desc:'Full visual presence. Share documents, demonstrate solutions. Best for complex consultations.' },
              { icon:'mic',   color:'var(--purple2)',  title:'Voice Call',  desc:'Private audio consultation. Comfortable for sensitive topics. Crisp, secure audio quality.' },
              { icon:'chat',  color:'#3B82F6',         title:'Text Chat',   desc:'Written exchanges with full documentation. Best for queries requiring precise written records.' },
            ].map((t,i)=>(
              <Reveal key={i} delay={i*.12}>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'16px' }}
                  onMouseEnter={e=>{const ic=e.currentTarget.querySelector('.session-icon');if(ic)ic.style.borderColor=`${t.color}50`;}}
                  onMouseLeave={e=>{const ic=e.currentTarget.querySelector('.session-icon');if(ic)ic.style.borderColor=`${t.color}25`;}}>
                  <div className="session-icon" style={{ width:'100px', height:'100px', borderRadius:'50%', background:`${t.color}12`, border:`1px solid ${t.color}25`, display:'flex', alignItems:'center', justifyContent:'center', transition:'border-color .3s', position:'relative' }}>
                    {/* Outer dashed ring */}
                    <svg width="108" height="108" style={{ position:'absolute', animation:'spinCW 12s linear infinite', opacity:.35 }}>
                      <circle cx="54" cy="54" r="52" fill="none" stroke={t.color} strokeWidth=".8" strokeDasharray="5 5"/>
                    </svg>
                    <Icon name={t.icon} size={36} color={t.color}/>
                  </div>
                  <div style={{ fontFamily:'var(--f-head)', fontSize:'17px', fontWeight:'600', letterSpacing:'1px', color:'var(--t1)' }}>{t.title}</div>
                  <div style={{ fontFamily:'var(--f-body)', fontSize:'13px', color:'var(--t3)', lineHeight:'1.75', maxWidth:'220px' }}>{t.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ position:'relative', padding:'96px 60px', background:'var(--void)', overflow:'hidden' }}>
        <DarkHex opacity={.04}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'760px', margin:'0 auto' }}>
          <Reveal>
            <div style={{ marginBottom:'52px' }}>
              <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(201,168,76,0.07)', border:'1px solid rgba(201,168,76,0.18)', borderRadius:'4px', padding:'6px 16px', marginBottom:'16px' }}>
                <span style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--gold)', letterSpacing:'3px' }}>FAQ_</span>
              </div>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(28px,4vw,50px)', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)' }}>
                Questions <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Answered.</span>
              </h2>
            </div>
          </Reveal>
          <div style={{ display:'flex', flexDirection:'column', gap:'2px' }}>
            {FAQS.map((f,i)=>(
              <Reveal key={i} delay={i*.06}>
                <div style={{ background:openFaq===i?'rgba(19,16,43,0.8)':'rgba(13,10,31,0.5)', border:`1px solid ${openFaq===i?'rgba(123,63,190,0.25)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px', overflow:'hidden', transition:'all .3s' }}>
                  <button onClick={()=>setOpenFaq(openFaq===i?null:i)} style={{ width:'100%', padding:'20px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', background:'none', border:'none', cursor:'pointer', textAlign:'left' }}>
                    <span style={{ fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'600', letterSpacing:'.5px', color:openFaq===i?'var(--t1)':'var(--t2)', flex:1, paddingRight:'16px', transition:'color .2s' }}>{f.q}</span>
                    <div style={{ width:'26px', height:'26px', borderRadius:'6px', background:openFaq===i?'rgba(123,63,190,0.15)':'rgba(255,255,255,0.04)', border:`1px solid ${openFaq===i?'rgba(123,63,190,0.3)':'rgba(255,255,255,0.07)'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .3s' }}>
                      <span style={{ fontFamily:'var(--f-head)', fontSize:'18px', color:openFaq===i?'var(--purple3)':'var(--t3)', transition:'transform .3s', display:'block', transform:openFaq===i?'rotate(45deg)':'none', lineHeight:1 }}>+</span>
                    </div>
                  </button>
                  {openFaq===i && <div style={{ padding:'0 24px 20px', fontFamily:'var(--f-body)', fontSize:'14px', color:'var(--t2)', lineHeight:'1.85', animation:'fadeUp .3s ease' }}>{f.a}</div>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:'96px 60px', background:'var(--dark)', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <DotMatrix color="rgba(201,168,76,0.07)" spacing={28}/>
        <RadialGlow color="rgba(201,168,76,0.1)" size="40%" top="50%" left="50%"/>
        <Reveal>
          <div style={{ position:'relative', zIndex:1 }}>
            <h2 style={{ fontFamily:'var(--f-head)', fontSize:'clamp(30px,4.5vw,58px)', fontWeight:'700', letterSpacing:'-1px', color:'var(--t1)', marginBottom:'14px' }}>
              Ready to <span style={{ background:'linear-gradient(135deg,var(--gold),var(--purple2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Get Started?</span>
            </h2>
            <p style={{ fontFamily:'var(--f-body)', fontSize:'15px', color:'var(--t2)', marginBottom:'36px' }}>Connect with a verified expert in under 90 seconds.</p>
            <button onClick={()=>nav('/experts')} style={{ display:'inline-flex', alignItems:'center', gap:'10px', fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', letterSpacing:'2px', color:'#fff', background:'linear-gradient(135deg,var(--gold),var(--purple))', padding:'18px 48px', borderRadius:'8px', border:'none', cursor:'pointer', boxShadow:'0 8px 32px rgba(201,168,76,0.3)', transition:'transform .2s,box-shadow .2s' }}
              onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 16px 48px rgba(123,63,190,0.45)';}}
              onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 8px 32px rgba(201,168,76,0.3)';}}>
              FIND YOUR EXPERT <Icon name="arrow" size={16} color="#fff"/>
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
