import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getExpertById, createBooking } from '../firebase';
import { createSessionRoom } from '../services/dailyService';
import { sendSessionBookedEmail } from '../services/emailService';
import { Icon, IconCircle } from '../components/Icons';
import { StarField, DotMatrix, RadialGlow } from '../components/Backgrounds';

const STATIC = {
  '1':{ name:'Dr. Priya Nair',      specialty:'Cardiology',          rate:85, rating:4.9, badge:'Top Expert', online:true },
  '2':{ name:'Rohan Fernando',       specialty:'Corporate Law',        rate:95, rating:4.8, badge:'Verified',   online:true },
  '3':{ name:'Dr. Amara Silva',      specialty:'Clinical Psychology',  rate:70, rating:5.0, badge:'Top Rated',  online:false },
  '4':{ name:'Kasun Perera',         specialty:'Software Architecture',rate:60, rating:4.9, badge:'Verified',   online:true },
  '5':{ name:'Dr. Nimal Jayasinghe', specialty:'General Medicine',     rate:65, rating:4.7, badge:'Verified',   online:true },
  '6':{ name:'Dilini Wickrama',      specialty:'Financial Planning',   rate:80, rating:4.8, badge:'Top Expert', online:false },
};

const SESSION_TYPES = [
  { id:'video', icon:'video', label:'Video Call', desc:'Full visual presence', color:'#3B82F6' },
  { id:'voice', icon:'mic',   label:'Voice Call', desc:'Private audio session',color:'var(--purple2)' },
  { id:'text',  icon:'chat',  label:'Text Chat',  desc:'Written exchange',      color:'var(--gold)' },
];

const DURATIONS = [
  { m:30,  label:'30 min' },
  { m:60,  label:'1 hour' },
  { m:90,  label:'1.5 hrs' },
  { m:120, label:'2 hours' },
];

function genTimes() {
  const slots = [];
  for (let h=8;h<=20;h++) for (let m=0;m<60;m+=30)
    slots.push(`${String(h).padStart(2,'0')}:${m===0?'00':'30'}`);
  return slots;
}

function genDates() {
  const d=[];
  for (let i=1;i<=14;i++) {
    const dt = new Date(); dt.setDate(dt.getDate()+i);
    d.push({ date:dt.toISOString().split('T')[0], label:dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}) });
  }
  return d;
}

const STEPS = [
  { n:1, label:'Session' },
  { n:2, label:'Schedule' },
  { n:3, label:'Review' },
  { n:4, label:'Confirmed' },
];

export default function Booking() {
  const { expertId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();

  const [expert, setExpert]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [step, setStep]         = useState(1);
  const [sessionType, setSessionType] = useState('video');
  const [duration, setDuration]       = useState(60);
  const [date, setDate]               = useState('');
  const [time, setTime]               = useState('');
  const [topic, setTopic]             = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [bookingId, setBookingId]     = useState('');
  const [roomUrl, setRoomUrl]         = useState('');

  const dates = genDates();
  const times = genTimes();
  const cost  = ((expert?.rate||60) * duration / 60).toFixed(2);
  const gold  = expert?.badge==='Top Expert'||expert?.badge==='Top Rated';

  useEffect(()=>{
    if (!user) { nav('/auth'); return; }
    async function load() {
      const real = await getExpertById(expertId);
      setExpert(real || STATIC[expertId] || null);
      setLoading(false);
    }
    load();
  },[expertId, user]);

  const handleConfirm = async () => {
    if (!date||!time) return;
    setSubmitting(true);

    // Create video room for video sessions (also created for voice/text as backup)
    const tempId = 'mr-' + Date.now();
    const room = sessionType !== 'text'
      ? await createSessionRoom(tempId, date, time, duration)
      : null;
    const roomLink = room?.url || null;
    const roomName = room?.name || null;
    if (roomLink) setRoomUrl(roomLink);

    const bData = {
      expertId, expertName:expert.name, expertSpecialty:expert.specialty,
      customerUid:user.uid||user.email, customerName:user.name, customerEmail:user.email,
      sessionType, duration, date, time, topic,
      amount:parseFloat(cost), status:'confirmed',
      roomUrl: roomLink, roomName,
    };
    const bid = await createBooking(bData);
    const finalId = bid || tempId;
    setBookingId(finalId);

    // Emails
    await sendSessionBookedEmail(user.email, user.name, {
      expertName:expert.name, specialty:expert.specialty,
      sessionDate:date, sessionTime:time, duration:`${duration} min`,
      amount:`$${cost}`,
      roomUrl: roomLink,
      dashboardUrl:`${window.location.origin}/dashboard/customer`,
    });
    setSubmitting(false);
    setStep(4);
  };

  if (loading) return (
    <div style={{ minHeight:'100vh',background:'var(--void)',display:'flex',alignItems:'center',justifyContent:'center',paddingTop:'64px' }}>
      <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:'16px' }}>
        <div style={{ width:'40px',height:'40px',border:'2px solid rgba(201,168,76,0.15)',borderTop:'2px solid var(--gold)',borderRadius:'50%',animation:'spinCW 1s linear infinite' }}/>
        <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'3px' }}>LOADING</div>
      </div>
    </div>
  );

  if (!expert) return (
    <div style={{ minHeight:'100vh',background:'var(--void)',display:'flex',alignItems:'center',justifyContent:'center',paddingTop:'64px',flexDirection:'column',gap:'16px' }}>
      <div style={{ fontFamily:'var(--f-head)',fontSize:'22px',color:'var(--t2)' }}>Expert not found</div>
      <button onClick={()=>nav('/experts')} style={{ fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',color:'#fff',background:'linear-gradient(135deg,var(--gold),var(--purple))',border:'none',padding:'12px 28px',borderRadius:'8px',cursor:'pointer' }}>BROWSE EXPERTS</button>
    </div>
  );

  const initials = expert.name.split(' ').map(w=>w[0]).join('').slice(0,2);

  return (
    <div style={{ minHeight:'100vh', background:'var(--void)', paddingTop:'64px', position:'relative', overflow:'hidden' }}>
      <StarField style={{ opacity:.4 }}/>
      <RadialGlow color="rgba(123,63,190,0.1)" size="50%" top="30%" left="70%"/>

      <div style={{ position:'relative', zIndex:1, maxWidth:'960px', margin:'0 auto', padding:'48px 40px 80px' }}>

        {/* Header */}
        <div style={{ display:'flex',alignItems:'center',gap:'8px',marginBottom:'36px' }}>
          <span onClick={()=>nav(`/expert/${expertId}`)} style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px',cursor:'pointer' }}
            onMouseEnter={e=>e.currentTarget.style.color='var(--gold)'} onMouseLeave={e=>e.currentTarget.style.color='var(--t3)'}>PROFILE</span>
          <span style={{ color:'var(--t4)',fontFamily:'var(--f-mono)',fontSize:'9px' }}>/</span>
          <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'2px' }}>BOOK SESSION</span>
        </div>

        {/* Progress steps */}
        <div style={{ display:'flex', alignItems:'center', gap:'0', marginBottom:'48px', maxWidth:'500px' }}>
          {STEPS.map((s,i)=>(
            <React.Fragment key={s.n}>
              <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:'6px' }}>
                <div style={{ width:'32px',height:'32px',borderRadius:'50%',background:step>=s.n?'linear-gradient(135deg,var(--gold),var(--purple))':'rgba(255,255,255,0.05)',border:`1px solid ${step>=s.n?'transparent':'rgba(255,255,255,0.08)'}`,display:'flex',alignItems:'center',justifyContent:'center',transition:'all .3s',boxShadow:step===s.n?'0 0 16px rgba(201,168,76,0.4)':'none' }}>
                  {step>s.n ? <Icon name="check" size={13} color="#fff"/> : <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',fontWeight:'700',color:step>=s.n?'#fff':'var(--t4)' }}>{s.n}</span>}
                </div>
                <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',letterSpacing:'1.5px',color:step>=s.n?'var(--gold)':'var(--t4)' }}>{s.label.toUpperCase()}</span>
              </div>
              {i<STEPS.length-1 && <div style={{ flex:1,height:'1px',background:step>s.n?'rgba(201,168,76,0.3)':'rgba(255,255,255,0.05)',margin:'0 6px',marginBottom:'22px',transition:'background .3s' }}/>}
            </React.Fragment>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'24px', alignItems:'start' }}>

          {/* Main panel */}
          <div>
            {/* ── STEP 1 — Session type + duration ── */}
            {step===1 && (
              <div style={{ background:'rgba(13,10,31,0.8)',backdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'14px',padding:'32px' }}>
                <div style={{ height:'2px',background:'linear-gradient(90deg,var(--gold),var(--purple))',margin:'-32px -32px 28px' }}/>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--gold)',marginBottom:'20px',opacity:.8 }}>SESSION TYPE_</div>
                <div style={{ display:'flex',flexDirection:'column',gap:'10px',marginBottom:'32px' }}>
                  {SESSION_TYPES.map(t=>(
                    <div key={t.id} onClick={()=>setSessionType(t.id)}
                      style={{ display:'flex',alignItems:'center',gap:'16px',padding:'16px 20px',border:`1px solid ${sessionType===t.id?`${t.color}40`:'rgba(255,255,255,0.07)'}`,borderRadius:'10px',cursor:'pointer',background:sessionType===t.id?`${t.color}08`:'rgba(255,255,255,0.02)',transition:'all .25s' }}>
                      <div style={{ position:'relative' }}>
                        <IconCircle name={t.icon} size={44} iconSize={18} color={sessionType===t.id?t.color:'var(--t3)'} bg={sessionType===t.id?`${t.color}15`:'rgba(255,255,255,0.04)'} border={sessionType===t.id?`${t.color}25`:'rgba(255,255,255,0.07)'}/>
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontFamily:'var(--f-head)',fontSize:'15px',fontWeight:'600',letterSpacing:'.5px',color:sessionType===t.id?'var(--t1)':'var(--t2)' }}>{t.label}</div>
                        <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1px',marginTop:'2px' }}>{t.desc.toUpperCase()}</div>
                      </div>
                      <div style={{ width:'18px',height:'18px',borderRadius:'50%',border:`2px solid ${sessionType===t.id?t.color:'rgba(255,255,255,0.15)'}`,display:'flex',alignItems:'center',justifyContent:'center' }}>
                        {sessionType===t.id && <div style={{ width:'8px',height:'8px',borderRadius:'50%',background:t.color }}/>}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--purple3)',marginBottom:'16px',opacity:.8 }}>DURATION_</div>
                <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px',marginBottom:'28px' }}>
                  {DURATIONS.map(d=>(
                    <div key={d.m} onClick={()=>setDuration(d.m)}
                      style={{ padding:'14px 10px',border:`1px solid ${duration===d.m?'rgba(201,168,76,0.4)':'rgba(255,255,255,0.07)'}`,borderRadius:'8px',cursor:'pointer',background:duration===d.m?'rgba(201,168,76,0.08)':'rgba(255,255,255,0.02)',textAlign:'center',transition:'all .2s' }}>
                      <div style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',color:duration===d.m?'var(--gold)':'var(--t2)' }}>{d.label}</div>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:duration===d.m?'var(--gold)':'var(--t3)',marginTop:'4px',opacity:.7 }}>${((expert.rate||60)*d.m/60).toFixed(0)}</div>
                    </div>
                  ))}
                </div>

                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--t3)',marginBottom:'10px' }}>SESSION TOPIC (OPTIONAL)_</div>
                <textarea value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Briefly describe what you'd like to discuss..."
                  rows={3} style={{ width:'100%',padding:'12px 14px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t1)',outline:'none',resize:'vertical',boxSizing:'border-box',marginBottom:'24px' }}/>

                <button onClick={()=>setStep(2)} style={{ width:'100%',background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'14px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer',boxShadow:'0 4px 20px rgba(201,168,76,0.25)' }}>
                  CHOOSE DATE & TIME
                </button>
              </div>
            )}

            {/* ── STEP 2 — Date + time ── */}
            {step===2 && (
              <div style={{ background:'rgba(13,10,31,0.8)',backdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'14px',padding:'32px' }}>
                <div style={{ height:'2px',background:'linear-gradient(90deg,var(--gold),var(--purple))',margin:'-32px -32px 28px' }}/>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--gold)',marginBottom:'20px',opacity:.8 }}>SELECT DATE_</div>
                <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'8px',marginBottom:'28px' }}>
                  {dates.map(d=>(
                    <div key={d.date} onClick={()=>setDate(d.date)}
                      style={{ padding:'12px 8px',border:`1px solid ${date===d.date?'rgba(201,168,76,0.4)':'rgba(255,255,255,0.07)'}`,borderRadius:'8px',cursor:'pointer',background:date===d.date?'rgba(201,168,76,0.08)':'rgba(255,255,255,0.02)',textAlign:'center',transition:'all .2s' }}>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:date===d.date?'var(--gold)':'var(--t3)',letterSpacing:'1px' }}>{d.label}</div>
                    </div>
                  ))}
                </div>

                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--purple3)',marginBottom:'16px',opacity:.8 }}>SELECT TIME_</div>
                <div style={{ display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:'8px',marginBottom:'28px' }}>
                  {times.map(t=>(
                    <div key={t} onClick={()=>setTime(t)}
                      style={{ padding:'10px 6px',border:`1px solid ${time===t?'rgba(123,63,190,0.4)':'rgba(255,255,255,0.06)'}`,borderRadius:'7px',cursor:'pointer',background:time===t?'rgba(123,63,190,0.1)':'rgba(255,255,255,0.02)',textAlign:'center',transition:'all .2s' }}>
                      <span style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:time===t?'var(--purple3)':'var(--t3)' }}>{t}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display:'flex',gap:'12px' }}>
                  <button onClick={()=>setStep(1)} style={{ flex:1,background:'rgba(255,255,255,0.04)',color:'var(--t2)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',padding:'14px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'600',letterSpacing:'2px',cursor:'pointer' }}>BACK</button>
                  <button onClick={()=>setStep(3)} disabled={!date||!time}
                    style={{ flex:2,background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'14px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',letterSpacing:'2px',cursor:!date||!time?'not-allowed':'pointer',opacity:!date||!time?.4:1 }}>
                    REVIEW BOOKING
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3 — Review ── */}
            {step===3 && (
              <div style={{ background:'rgba(13,10,31,0.8)',backdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'14px',padding:'32px' }}>
                <div style={{ height:'2px',background:'linear-gradient(90deg,var(--gold),var(--purple))',margin:'-32px -32px 28px' }}/>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--gold)',marginBottom:'24px',opacity:.8 }}>REVIEW BOOKING_</div>

                <div style={{ display:'flex',flexDirection:'column',gap:'2px',marginBottom:'24px' }}>
                  {[
                    { label:'EXPERT',       val:expert.name },
                    { label:'SPECIALTY',    val:expert.specialty },
                    { label:'SESSION TYPE', val:SESSION_TYPES.find(t=>t.id===sessionType)?.label||sessionType },
                    { label:'DURATION',     val:`${duration} minutes` },
                    { label:'DATE',         val:date },
                    { label:'TIME',         val:time },
                    { label:'TOTAL COST',   val:`$${cost}`, highlight:true },
                  ].map(r=>(
                    <div key={r.label} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'13px 16px',background:r.highlight?'rgba(201,168,76,0.07)':'rgba(255,255,255,0.02)',borderRadius:'8px',border:`1px solid ${r.highlight?'rgba(201,168,76,0.18)':'rgba(255,255,255,0.05)'}` }}>
                      <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)' }}>{r.label}</span>
                      <span style={{ fontFamily:r.highlight?'var(--f-head)':'var(--f-body)',fontSize:r.highlight?'18px':'14px',fontWeight:r.highlight?'700':'400',color:r.highlight?'var(--gold)':'var(--t1)',letterSpacing:r.highlight?'1px':'0' }}>{r.val}</span>
                    </div>
                  ))}
                </div>

                <div style={{ background:'rgba(201,168,76,0.07)',border:'1px solid rgba(201,168,76,0.18)',borderRadius:'8px',padding:'12px 16px',fontFamily:'var(--f-body)',fontSize:'13px',color:'rgba(201,168,76,0.9)',lineHeight:'1.65',marginBottom:'24px',display:'flex',alignItems:'flex-start',gap:'10px' }}>
                  <Icon name="lock" size={14} color="var(--gold)" style={{ flexShrink:0,marginTop:'1px' }}/>
                  <span>Your session will be confirmed immediately. Payment via PayHere will be collected at session time. You can manage or cancel from your dashboard up to 2 hours before.</span>
                </div>

                <div style={{ display:'flex',gap:'12px' }}>
                  <button onClick={()=>setStep(2)} style={{ flex:1,background:'rgba(255,255,255,0.04)',color:'var(--t2)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',padding:'14px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'600',letterSpacing:'2px',cursor:'pointer' }}>BACK</button>
                  <button onClick={handleConfirm} disabled={submitting}
                    style={{ flex:2,background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'14px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',letterSpacing:'2px',cursor:submitting?'not-allowed':'pointer',opacity:submitting?.7:1,boxShadow:'0 4px 20px rgba(201,168,76,0.3)' }}>
                    {submitting?'CONFIRMING...':'CONFIRM BOOKING'}
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 4 — Confirmed ── */}
            {step===4 && (
              <div style={{ background:'rgba(13,10,31,0.8)',backdropFilter:'blur(20px)',border:'1px solid rgba(16,185,129,0.25)',borderRadius:'14px',padding:'48px 32px',textAlign:'center' }}>
                <div style={{ width:'72px',height:'72px',borderRadius:'50%',background:'rgba(16,185,129,0.1)',border:'1px solid rgba(16,185,129,0.3)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 24px',boxShadow:'0 0 40px rgba(16,185,129,0.2)',animation:'glowPulse 2s ease-in-out infinite' }}>
                  <Icon name="check" size={30} color="#10B981"/>
                </div>
                <h2 style={{ fontFamily:'var(--f-head)',fontSize:'28px',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',marginBottom:'10px' }}>Session Confirmed</h2>
                <p style={{ fontFamily:'var(--f-body)',fontSize:'15px',color:'var(--t2)',marginBottom:'8px' }}>
                  Your session with <strong style={{ color:'var(--gold)' }}>{expert.name}</strong> is booked.
                </p>
                <p style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',marginBottom:'6px' }}>{date} at {time} · {duration} minutes</p>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px',marginBottom:'32px' }}>CONFIRMATION SENT TO {user?.email?.toUpperCase()}</div>
                {bookingId && <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1.5px',marginBottom:'24px',background:'rgba(255,255,255,0.03)',borderRadius:'6px',padding:'8px 14px',display:'inline-block' }}>REF: {bookingId.toUpperCase().slice(0,12)}</div>}

                {/* Join Room button — video/voice sessions */}
                {roomUrl && (
                  <div style={{ marginBottom:'24px' }}>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px',marginBottom:'10px' }}>YOUR SESSION ROOM IS READY_</div>
                    <a href={roomUrl} target="_blank" rel="noopener noreferrer"
                      style={{ display:'inline-flex',alignItems:'center',gap:'10px',background:'linear-gradient(135deg,#3B82F6,#6366F1)',color:'#fff',border:'none',borderRadius:'10px',padding:'16px 32px',fontFamily:'var(--f-head)',fontSize:'12px',fontWeight:'700',letterSpacing:'2px',textDecoration:'none',boxShadow:'0 4px 24px rgba(59,130,246,0.4)',transition:'transform .2s,box-shadow .2s' }}
                      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 32px rgba(59,130,246,0.5)';}}
                      onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 4px 24px rgba(59,130,246,0.4)';}}>
                      <Icon name="video" size={16} color="#fff"/>
                      JOIN SESSION ROOM
                    </a>
                    <div style={{ fontFamily:'var(--f-body)',fontSize:'12px',color:'var(--t3)',marginTop:'8px' }}>Room is private — only you and your expert can join.</div>
                  </div>
                )}

                <div style={{ display:'flex',gap:'12px',justifyContent:'center' }}>
                  <button onClick={()=>nav('/dashboard/customer')} style={{ background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'13px 28px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer' }}>MY DASHBOARD</button>
                  <button onClick={()=>nav('/experts')} style={{ background:'rgba(255,255,255,0.04)',color:'var(--t2)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',padding:'13px 28px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'600',letterSpacing:'2px',cursor:'pointer' }}>BROWSE MORE</button>
                </div>
              </div>
            )}
          </div>

          {/* Right — Expert summary card */}
          <div style={{ position:'sticky', top:'80px' }}>
            <div style={{ background:'rgba(13,10,31,0.8)',backdropFilter:'blur(20px)',border:`1px solid ${gold?'rgba(201,168,76,0.2)':'rgba(123,63,190,0.18)'}`,borderRadius:'12px',padding:'24px',overflow:'hidden',position:'relative' }}>
              <div style={{ position:'absolute',top:0,left:0,right:0,height:'2px',background:'linear-gradient(90deg,var(--gold),var(--purple))' }}/>
              <DotMatrix color="rgba(201,168,76,0.05)" spacing={22}/>
              <div style={{ position:'relative',zIndex:1 }}>
                <div style={{ display:'flex',alignItems:'center',gap:'12px',marginBottom:'16px' }}>
                  <div style={{ width:'46px',height:'46px',borderRadius:'10px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                    <span style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'700',color:'#fff' }}>{initials}</span>
                  </div>
                  <div>
                    <div style={{ fontFamily:'var(--f-head)',fontSize:'14px',fontWeight:'600',color:'var(--t1)' }}>{expert.name}</div>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'1px',opacity:.8,marginTop:'1px' }}>{expert.specialty}</div>
                  </div>
                </div>
                <div style={{ display:'flex',flexDirection:'column',gap:'10px',paddingTop:'14px',borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                  {[
                    { label:'Rate',     val:`$${expert.rate}/hr` },
                    { label:'Rating',   val:`${expert.rating} / 5.0` },
                    ...(step>=2?[{ label:'Type',  val:SESSION_TYPES.find(t=>t.id===sessionType)?.label||sessionType }]:[]),
                    ...(step>=2?[{ label:'Duration', val:`${duration} min` }]:[]),
                    ...(step>=3&&date?[{ label:'Date', val:date }]:[]),
                    ...(step>=3&&time?[{ label:'Time', val:time }]:[]),
                  ].map(r=>(
                    <div key={r.label} style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                      <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'1.5px',color:'var(--t3)' }}>{r.label.toUpperCase()}</span>
                      <span style={{ fontFamily:'var(--f-body)',fontSize:'13px',fontWeight:'500',color:'var(--t1)' }}>{r.val}</span>
                    </div>
                  ))}
                  {step>=2 && (
                    <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',paddingTop:'10px',borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'1.5px',color:'var(--t3)' }}>TOTAL</span>
                      <span style={{ fontFamily:'var(--f-head)',fontSize:'20px',fontWeight:'700',background:'linear-gradient(135deg,var(--gold),var(--gold2))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent' }}>${cost}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
