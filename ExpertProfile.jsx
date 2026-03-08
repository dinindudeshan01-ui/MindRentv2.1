import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getExpertById, getExpertReviews, submitReview } from '../firebase';
import { Icon, IconCircle } from '../components/Icons';
import { StarField, DotMatrix, RadialGlow, ScanLines } from '../components/Backgrounds';

const STATIC = {
  '1':{ name:'Dr. Priya Nair',      specialty:'Cardiology',          experience:22, rate:85, rating:4.9, reviewCount:1240, badge:'Top Expert', online:true,  bio:'Specialist in heart disease prevention, diagnosis, and treatment. Experienced in managing complex cardiac conditions including coronary artery disease, heart failure, and arrhythmias.',  qualifications:'MBBS, MD Cardiology, FACC', languages:'English, Tamil, Hindi', availability:'Mon–Fri 9am–6pm', responseTime:'Under 5 min', category:'Medicine' },
  '2':{ name:'Rohan Fernando',       specialty:'Corporate Law',        experience:18, rate:95, rating:4.8, reviewCount:980,  badge:'Verified',   online:true,  bio:'Expert in corporate law, commercial contracts, mergers & acquisitions, and dispute resolution. Represented Fortune 500 companies and startups across South Asia.',                    qualifications:'LLB (Hons), LLM Commercial Law', languages:'English, Sinhala', availability:'Mon–Sat 8am–8pm', responseTime:'Under 10 min', category:'Legal' },
  '3':{ name:'Dr. Amara Silva',      specialty:'Clinical Psychology',  experience:15, rate:70, rating:5.0, reviewCount:2100, badge:'Top Rated',  online:false, bio:'Specialised in anxiety disorders, depression, trauma recovery, and relationship counselling. Uses evidence-based CBT and mindfulness approaches tailored to each individual.',     qualifications:'BSc Psychology, PhD Clinical Psychology', languages:'English, Sinhala', availability:'Tue–Sat 10am–7pm', responseTime:'Under 15 min', category:'Psychology' },
  '4':{ name:'Kasun Perera',         specialty:'Software Architecture',experience:12, rate:60, rating:4.9, reviewCount:760,  badge:'Verified',   online:true,  bio:'Full-stack expert specialising in React, Node.js, cloud architecture, and scalable system design. Helped 50+ startups build and scale their tech infrastructure.',                    qualifications:'BSc Computer Science, AWS Certified', languages:'English, Sinhala', availability:'Mon–Fri 6pm–10pm, Weekends', responseTime:'Under 5 min', category:'Technology' },
  '5':{ name:'Dr. Nimal Jayasinghe', specialty:'General Medicine',     experience:25, rate:65, rating:4.7, reviewCount:1840, badge:'Verified',   online:true,  bio:'Experienced GP with deep expertise in family medicine, preventive healthcare, and chronic disease management. Trusted by patients across all age groups.',                          qualifications:'MBBS, MRCGP', languages:'English, Sinhala, Tamil', availability:'Mon–Sat 8am–5pm', responseTime:'Under 10 min', category:'Medicine' },
  '6':{ name:'Dilini Wickrama',      specialty:'Financial Planning',   experience:14, rate:80, rating:4.8, reviewCount:640,  badge:'Top Expert', online:false, bio:'CFA charterholder with expertise in investment planning, portfolio management, tax optimisation, and wealth management for individuals and corporations.',                          qualifications:'BSc Finance, CFA Charter', languages:'English, Sinhala', availability:'Mon–Fri 9am–6pm', responseTime:'Under 20 min', category:'Finance' },
};

const STATIC_REVIEWS = [
  { name:'Dinesh K.',  rating:5, time:'2 weeks ago',  text:'Absolutely brilliant session. Got clear answers in minutes. Worth every cent.' },
  { name:'Priya M.',   rating:5, time:'1 month ago',  text:'Professional, knowledgeable, and patient. Explained everything clearly. Will book again.' },
  { name:'Rajan S.',   rating:4, time:'3 weeks ago',  text:'Very helpful session. Gave me exactly the guidance I needed. Highly recommend.' },
  { name:'Amali W.',   rating:5, time:'2 months ago', text:'The best expert I have spoken with. Life-changing advice.' },
];

function Stars({ rating, size=14 }) {
  return (
    <div style={{ display:'flex', gap:'2px', alignItems:'center' }}>
      {[1,2,3,4,5].map(i=>(
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i<=Math.round(rating)?'var(--gold)':'rgba(255,255,255,0.1)'} stroke={i<=Math.round(rating)?'var(--gold)':'rgba(255,255,255,0.15)'} strokeWidth="1">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>
        </svg>
      ))}
    </div>
  );
}

export default function ExpertProfile() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [expert, setExpert]     = useState(null);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating:5, text:'' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const realExpert = await getExpertById(id);
      const realReviews = await getExpertReviews(id);
      setExpert(realExpert || STATIC[id] || null);
      setReviews(realReviews.length > 0 ? realReviews : STATIC_REVIEWS);
      setLoading(false);
    }
    load();
  }, [id]);

  const handleSubmitReview = async () => {
    if (!user) return nav('/auth');
    if (!reviewForm.text.trim()) return;
    setSubmitting(true);
    await submitReview({
      expertId: id,
      customerId: user.uid || user.email,
      customerName: user.name || 'Anonymous',
      rating: reviewForm.rating,
      text: reviewForm.text,
    });
    setSubmitted(true);
    setSubmitting(false);
    const fresh = await getExpertReviews(id);
    if (fresh.length) setReviews(fresh);
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'var(--void)', display:'flex', alignItems:'center', justifyContent:'center', paddingTop:'64px' }}>
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'16px' }}>
        <div style={{ width:'40px',height:'40px',border:'2px solid rgba(201,168,76,0.15)',borderTop:'2px solid var(--gold)',borderRadius:'50%',animation:'spinCW 1s linear infinite' }}/>
        <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'3px' }}>LOADING EXPERT</div>
      </div>
    </div>
  );

  if (!expert) return (
    <div style={{ minHeight:'100vh', background:'var(--void)', display:'flex', alignItems:'center', justifyContent:'center', paddingTop:'64px', flexDirection:'column', gap:'16px' }}>
      <IconCircle name="search" size={64} iconSize={26} color="var(--t3)" bg="rgba(255,255,255,0.03)" border="rgba(255,255,255,0.07)"/>
      <div style={{ fontFamily:'var(--f-head)',fontSize:'22px',fontWeight:'600',letterSpacing:'1px',color:'var(--t2)' }}>EXPERT NOT FOUND</div>
      <button onClick={()=>nav('/experts')} style={{ fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',color:'#fff',background:'linear-gradient(135deg,var(--gold),var(--purple))',border:'none',padding:'12px 28px',borderRadius:'8px',cursor:'pointer' }}>BROWSE EXPERTS</button>
    </div>
  );

  const initials = expert.name.split(' ').map(w=>w[0]).join('').slice(0,2);
  const gold = expert.badge==='Top Expert'||expert.badge==='Top Rated';

  return (
    <div style={{ background:'var(--void)', minHeight:'100vh', paddingTop:'64px' }}>

      {/* ── Hero header ── */}
      <div style={{ position:'relative', background:'linear-gradient(180deg,var(--void) 0%,#0A0720 100%)', padding:'56px 60px 52px', overflow:'hidden' }}>
        <StarField style={{ opacity:.5 }}/>
        <RadialGlow color="rgba(123,63,190,0.12)" size="50%" top="50%" left="70%"/>
        <div style={{ position:'relative', zIndex:1, maxWidth:'1100px', margin:'0 auto' }}>
          {/* Breadcrumb */}
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'28px' }}>
            <span onClick={()=>nav('/experts')} style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'2px',cursor:'pointer',transition:'color .2s' }}
              onMouseEnter={e=>e.currentTarget.style.color='var(--gold)'} onMouseLeave={e=>e.currentTarget.style.color='var(--t3)'}>EXPERTS</span>
            <span style={{ color:'var(--t4)',fontFamily:'var(--f-mono)',fontSize:'9px' }}>/</span>
            <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'2px' }}>{expert.name.toUpperCase()}</span>
          </div>

          <div style={{ display:'flex', alignItems:'flex-start', gap:'28px', flexWrap:'wrap' }}>
            {/* Avatar */}
            <div style={{ position:'relative', flexShrink:0 }}>
              <div style={{ width:'88px',height:'88px',borderRadius:'16px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 8px 32px rgba(201,168,76,0.3)' }}>
                <span style={{ fontFamily:'var(--f-head)',fontSize:'28px',fontWeight:'700',color:'#fff',letterSpacing:'1px' }}>{initials}</span>
              </div>
              {expert.online && <div style={{ position:'absolute',bottom:'-3px',right:'-3px',width:'18px',height:'18px',borderRadius:'50%',background:'#10B981',border:'3px solid var(--deep)',boxShadow:'0 0 10px rgba(16,185,129,0.7)' }}/>}
            </div>

            {/* Info */}
            <div style={{ flex:1, minWidth:'200px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'8px', flexWrap:'wrap' }}>
                <h1 style={{ fontFamily:'var(--f-head)',fontSize:'clamp(22px,3vw,36px)',fontWeight:'700',letterSpacing:'-0.5px',color:'var(--t1)',margin:0 }}>{expert.name}</h1>
                <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',letterSpacing:'1.5px',padding:'4px 12px',borderRadius:'100px',background:gold?'rgba(201,168,76,0.1)':'rgba(123,63,190,0.12)',color:gold?'var(--gold)':'var(--purple3)',border:`1px solid ${gold?'rgba(201,168,76,0.25)':'rgba(123,63,190,0.3)'}` }}>{(expert.badge||'').toUpperCase()}</span>
              </div>
              <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--gold)',letterSpacing:'2px',marginBottom:'14px',opacity:.8 }}>
                {expert.specialty} · {expert.experience} YRS EXPERIENCE
              </div>
              {/* Stats row */}
              <div style={{ display:'flex', gap:'24px', flexWrap:'wrap' }}>
                {[
                  { icon:'star',     val:`${expert.rating}`,                           label:'Rating' },
                  { icon:'user',     val:`${(expert.reviewCount||0).toLocaleString()}`, label:'Sessions' },
                  { icon:'coin',     val:`$${expert.rate}/hr`,                          label:'Rate' },
                  { icon:'calendar', val:expert.responseTime||'< 15 min',               label:'Response' },
                ].map(s=>(
                  <div key={s.label} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                    <Icon name={s.icon} size={13} color="var(--t3)"/>
                    <div>
                      <div style={{ fontFamily:'var(--f-head)',fontSize:'15px',fontWeight:'700',letterSpacing:'.5px',color:'var(--t1)',lineHeight:1 }}>{s.val}</div>
                      <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'1.5px',marginTop:'2px' }}>{s.label.toUpperCase()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Booking card */}
            <div style={{ background:'rgba(13,10,31,0.9)',backdropFilter:'blur(20px)',border:'1px solid rgba(201,168,76,0.2)',borderRadius:'12px',padding:'24px',minWidth:'220px',flexShrink:0 }}>
              <div style={{ height:'2px',background:'linear-gradient(90deg,var(--gold),var(--purple))',borderRadius:'2px',marginBottom:'18px',marginTop:'-24px',marginLeft:'-24px',marginRight:'-24px' }}/>
              <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'2px',marginBottom:'4px' }}>SESSION RATE</div>
              <div style={{ fontFamily:'var(--f-head)',fontSize:'38px',fontWeight:'700',letterSpacing:'-1px',background:'linear-gradient(135deg,var(--gold),var(--gold2))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',lineHeight:1,marginBottom:'16px' }}>${expert.rate}<span style={{ fontSize:'14px',fontFamily:'var(--f-mono)',WebkitTextFillColor:'var(--t3)',color:'var(--t3)' }}>/hr</span></div>
              {expert.online && (
                <div style={{ display:'flex',alignItems:'center',gap:'6px',background:'rgba(16,185,129,0.07)',border:'1px solid rgba(16,185,129,0.2)',borderRadius:'6px',padding:'6px 10px',marginBottom:'14px' }}>
                  <div style={{ width:'5px',height:'5px',borderRadius:'50%',background:'#10B981',boxShadow:'0 0 6px #10B981',animation:'pulseGlow 2s ease-in-out infinite' }}/>
                  <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'#10B981',letterSpacing:'1px' }}>AVAILABLE NOW</span>
                </div>
              )}
              <button onClick={()=>nav(`/booking/${id}`)} style={{ width:'100%',background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'13px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer',boxShadow:'0 4px 20px rgba(201,168,76,0.3)',transition:'transform .2s,box-shadow .2s' }}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 28px rgba(123,63,190,0.45)';}}
                onMouseLeave={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 4px 20px rgba(201,168,76,0.3)';}}>
                BOOK SESSION
              </button>
              <div style={{ marginTop:'12px', display:'flex', flexDirection:'column', gap:'6px' }}>
                {[{icon:'shield',t:'Verified Expert'},{icon:'lock',t:'Secure Session'},{icon:'check',t:'Satisfaction Guaranteed'}].map(x=>(
                  <div key={x.t} style={{ display:'flex',alignItems:'center',gap:'7px' }}>
                    <Icon name={x.icon} size={11} color="var(--t3)"/>
                    <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)',letterSpacing:'1px' }}>{x.t.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ maxWidth:'1100px', margin:'0 auto', padding:'48px 60px 80px', display:'grid', gridTemplateColumns:'2fr 1fr', gap:'32px', alignItems:'start' }}>

        {/* Left — About + Reviews */}
        <div>
          {/* About */}
          <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'28px',marginBottom:'16px',position:'relative',overflow:'hidden' }}>
            <DotMatrix color="rgba(201,168,76,0.05)" spacing={24}/>
            <div style={{ position:'relative',zIndex:1 }}>
              <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--gold)',marginBottom:'14px',opacity:.8 }}>ABOUT_</div>
              <p style={{ fontFamily:'var(--f-body)',fontSize:'15px',color:'var(--t2)',lineHeight:'1.85' }}>{expert.bio||'No bio provided.'}</p>
            </div>
          </div>

          {/* Details */}
          <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'28px',marginBottom:'16px' }}>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--purple3)',marginBottom:'18px',opacity:.8 }}>DETAILS_</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
              {[
                { icon:'check',    label:'Qualifications', val:expert.qualifications||'—' },
                { icon:'globe',    label:'Languages',      val:expert.languages||'English' },
                { icon:'calendar', label:'Availability',   val:expert.availability||'By appointment' },
                { icon:'bolt',     label:'Response Time',  val:expert.responseTime||'< 15 min' },
              ].map(d=>(
                <div key={d.label} style={{ display:'flex',gap:'12px',alignItems:'flex-start' }}>
                  <div style={{ width:'32px',height:'32px',borderRadius:'8px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                    <Icon name={d.icon} size={13} color="var(--t3)"/>
                  </div>
                  <div>
                    <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'1.5px',marginBottom:'3px' }}>{d.label.toUpperCase()}</div>
                    <div style={{ fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t2)' }}>{d.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'28px' }}>
            <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'22px' }}>
              <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--gold)',opacity:.8 }}>REVIEWS_</div>
              <div style={{ display:'flex',alignItems:'center',gap:'8px' }}>
                <Stars rating={expert.rating||4.9}/>
                <span style={{ fontFamily:'var(--f-head)',fontSize:'15px',fontWeight:'700',color:'var(--t1)' }}>{expert.rating||4.9}</span>
                <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--t3)' }}>({(expert.reviewCount||reviews.length).toLocaleString()})</span>
              </div>
            </div>

            <div style={{ display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px' }}>
              {reviews.slice(0,4).map((r,i)=>(
                <div key={i} style={{ background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.05)',borderRadius:'10px',padding:'16px 18px' }}>
                  <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'10px' }}>
                    <div style={{ display:'flex',alignItems:'center',gap:'10px' }}>
                      <div style={{ width:'32px',height:'32px',borderRadius:'8px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center' }}>
                        <span style={{ fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',color:'#fff' }}>{(r.customerName||r.name||'?')[0]}</span>
                      </div>
                      <div>
                        <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)' }}>{r.customerName||r.name}</div>
                        <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'1px' }}>{r.time||'Recently'}</div>
                      </div>
                    </div>
                    <Stars rating={r.rating} size={11}/>
                  </div>
                  <p style={{ fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t2)',lineHeight:'1.7',margin:0 }}>{r.text}</p>
                </div>
              ))}
            </div>

            {/* Submit review */}
            {user && user.role==='customer' && !submitted && (
              <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)',paddingTop:'20px' }}>
                <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)',marginBottom:'14px' }}>LEAVE A REVIEW_</div>
                <div style={{ display:'flex',gap:'8px',marginBottom:'14px' }}>
                  {[1,2,3,4,5].map(s=>(
                    <button key={s} onClick={()=>setReviewForm(f=>({...f,rating:s}))} style={{ background:'none',border:'none',cursor:'pointer',padding:'2px' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill={s<=reviewForm.rating?'var(--gold)':'rgba(255,255,255,0.1)'} stroke={s<=reviewForm.rating?'var(--gold)':'rgba(255,255,255,0.15)'} strokeWidth="1">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>
                      </svg>
                    </button>
                  ))}
                </div>
                <textarea value={reviewForm.text} onChange={e=>setReviewForm(f=>({...f,text:e.target.value}))}
                  placeholder="Share your experience with this expert..."
                  rows={3}
                  style={{ width:'100%',padding:'12px 14px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'8px',fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t1)',outline:'none',resize:'vertical',marginBottom:'12px',boxSizing:'border-box' }}/>
                <button onClick={handleSubmitReview} disabled={!reviewForm.text.trim()||submitting}
                  style={{ fontFamily:'var(--f-head)',fontSize:'10px',fontWeight:'700',letterSpacing:'2px',color:'#fff',background:'linear-gradient(135deg,var(--gold),var(--purple))',border:'none',padding:'11px 24px',borderRadius:'8px',cursor:submitting?'not-allowed':'pointer',opacity:!reviewForm.text.trim()?0.4:1 }}>
                  {submitting?'SUBMITTING...':'SUBMIT REVIEW'}
                </button>
              </div>
            )}
            {submitted && <div style={{ background:'rgba(16,185,129,0.07)',border:'1px solid rgba(16,185,129,0.2)',borderRadius:'8px',padding:'12px 16px',fontFamily:'var(--f-mono)',fontSize:'10px',color:'#6EE7B7',letterSpacing:'2px',marginTop:'16px' }}>REVIEW SUBMITTED — THANK YOU</div>}
          </div>
        </div>

        {/* Right — session format selector */}
        <div style={{ position:'sticky', top:'80px' }}>
          <div style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'24px',marginBottom:'12px' }}>
            <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'3px',color:'var(--t3)',marginBottom:'16px' }}>SESSION FORMATS_</div>
            {[
              { icon:'video', label:'Video Call', desc:'Full visual consultation', color:'#3B82F6' },
              { icon:'mic',   label:'Voice Call', desc:'Private audio session',    color:'var(--purple2)' },
              { icon:'chat',  label:'Text Chat',  desc:'Written exchange',         color:'var(--gold)' },
            ].map(t=>(
              <div key={t.label} style={{ display:'flex',alignItems:'center',gap:'12px',padding:'12px 14px',borderRadius:'8px',background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.05)',marginBottom:'8px',transition:'all .2s' }}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=`${t.color}30`;e.currentTarget.style.background=`${t.color}07`;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.05)';e.currentTarget.style.background='rgba(255,255,255,0.02)';}}>
                <IconCircle name={t.icon} size={34} iconSize={14} color={t.color} bg={`${t.color}12`} border={`${t.color}20`}/>
                <div>
                  <div style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'600',color:'var(--t1)' }}>{t.label}</div>
                  <div style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'1px',marginTop:'1px' }}>{t.desc.toUpperCase()}</div>
                </div>
              </div>
            ))}
            <button onClick={()=>nav(`/booking/${id}`)} style={{ width:'100%',background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',borderRadius:'8px',padding:'13px',fontFamily:'var(--f-head)',fontSize:'11px',fontWeight:'700',letterSpacing:'2px',cursor:'pointer',marginTop:'8px',boxShadow:'0 4px 20px rgba(201,168,76,0.25)',transition:'transform .2s' }}
              onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'} onMouseLeave={e=>e.currentTarget.style.transform='none'}>
              BOOK NOW
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
