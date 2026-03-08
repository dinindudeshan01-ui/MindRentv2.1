import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { StarField, DotMatrix } from '../components/Backgrounds';

const SECTIONS = [
  {
    n:'OVERVIEW', title:'Our Commitment to Your Privacy',
    body:`MindRent ("we", "us", "our") operates mindrentofficial.netlify.app. We are committed to protecting your personal information and your right to privacy. This policy explains what we collect, how we use it, and your rights. Questions? Contact mindrentapp@gmail.com.`,
  },
  {
    n:'01', title:'Information We Collect',
    items:['Full name — to personalise your account','Email address — for verification, login, notifications','Phone number — optionally provided during registration','Profile info — for experts: bio, qualifications, specialty','Payment info — processed via PayHere (we never store card details)','Usage data — pages visited, session history, interaction logs'],
  },
  {
    n:'02', title:'How We Use Your Information',
    items:['Create and manage your MindRent account','Verify identity via OTP during signup','Connect customers with verified experts','Process payments for sessions','Send booking confirmations, reminders, and receipts','Review and approve expert applications','Improve the platform and fix technical issues','Comply with legal obligations'],
    note:'We do not sell, rent, or trade your personal information to any third party.',
  },
  {
    n:'03', title:'Third-Party Services',
    items:['Firebase (Google) — database, authentication, and storage','EmailJS — transactional emails (OTPs, booking confirmations)','Daily.co — private encrypted video rooms for sessions','PayHere — payment processing in Sri Lanka','Netlify — platform hosting'],
  },
  {
    n:'04', title:'Data Storage and Security',
    body:'Your data is stored on Google Firebase servers with industry-standard security.',
    items:['Firestore Security Rules — only authenticated users access their own data','HTTPS encryption on all data transmission','Role-based access control — admins, customers, and experts each have restricted access'],
    note:'No method of internet transmission is 100% secure. We take all reasonable precautions.',
  },
  {
    n:'05', title:'Cookies',
    body:'MindRent uses essential cookies to maintain your login session only. No advertising or tracking cookies are used. Disabling cookies may affect platform functionality.',
  },
  {
    n:'06', title:'Your Rights',
    body:'You have the following rights regarding your personal data:',
    items:['Access — request a copy of your data','Correction — request inaccurate data be corrected','Deletion — request permanent account and data deletion','Portability — request your data in a portable format'],
    note:'Contact mindrentapp@gmail.com. We respond within 14 business days.',
  },
  {
    n:'07', title:"Children's Privacy",
    body:'MindRent is not intended for anyone under 18. We do not knowingly collect data from minors. If we discover a minor has registered, we will delete their account immediately.',
  },
  {
    n:'08', title:'Changes to This Policy',
    body:'We may update this policy from time to time. The "Last updated" date will reflect changes and registered users will be notified by email.',
  },
  {
    n:'09', title:'Contact Us',
    body:'Email: mindrentapp@gmail.com\nWebsite: mindrentofficial.netlify.app\nCountry: Sri Lanka',
  },
];

export default function PrivacyPolicy() {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ background:'var(--void)', minHeight:'100vh', fontFamily:'var(--f-body)' }}>
      {/* Nav */}
      <nav style={{ background:'rgba(7,5,15,0.97)',backdropFilter:'blur(20px)',borderBottom:'1px solid rgba(255,255,255,0.06)',padding:'16px 40px',display:'flex',alignItems:'center',gap:'12px',position:'sticky',top:0,zIndex:100 }}>
        <div style={{ width:'32px',height:'32px',borderRadius:'8px',background:'linear-gradient(135deg,var(--gold),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center' }}>
          <span style={{ fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'700',color:'#fff' }}>M</span>
        </div>
        <span style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'700',letterSpacing:'2px',color:'var(--t1)' }}>MINDRENT</span>
        <Link to="/" style={{ marginLeft:'auto',fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',textDecoration:'none',letterSpacing:'1.5px',transition:'color .2s' }}
          onMouseEnter={e=>e.currentTarget.style.color='var(--gold)'} onMouseLeave={e=>e.currentTarget.style.color='var(--t3)'}>
          BACK TO HOME
        </Link>
      </nav>

      {/* Hero */}
      <div style={{ position:'relative',background:'linear-gradient(180deg,var(--void) 0%,#0A0720 100%)',padding:'64px 40px 56px',textAlign:'center',overflow:'hidden' }}>
        <StarField style={{ opacity:.5 }}/>
        <div style={{ position:'relative',zIndex:1 }}>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'4px',marginBottom:'12px',opacity:.8 }}>LEGAL_</div>
          <h1 style={{ fontFamily:'var(--f-head)',fontSize:'clamp(32px,5vw,52px)',fontWeight:'700',letterSpacing:'-1px',color:'var(--t1)',marginBottom:'10px' }}>Privacy Policy</h1>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'2px' }}>LAST UPDATED: MARCH 6, 2026</div>
        </div>
      </div>

      {/* Sections */}
      <div style={{ maxWidth:'760px',margin:'0 auto',padding:'48px 24px 80px' }}>
        {SECTIONS.map((s,i)=>(
          <div key={i} style={{ background:'rgba(13,10,31,0.7)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',marginBottom:'10px',overflow:'hidden',transition:'border-color .2s' }}
            onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(201,168,76,0.2)'}
            onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
            <button onClick={()=>setOpen(open===i?null:i)} style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 24px',background:'none',border:'none',cursor:'pointer',textAlign:'left' }}>
              <div style={{ display:'flex',alignItems:'center',gap:'14px' }}>
                <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'2px',opacity:.7,flexShrink:0 }}>{s.n}</span>
                <span style={{ fontFamily:'var(--f-head)',fontSize:'16px',fontWeight:'600',letterSpacing:'.5px',color:'var(--t1)' }}>{s.title}</span>
              </div>
              <span style={{ fontFamily:'var(--f-mono)',fontSize:'14px',color:'var(--t3)',transition:'transform .3s',display:'inline-block',transform:open===i?'rotate(180deg)':'rotate(0deg)' }}>↓</span>
            </button>
            {open===i && (
              <div style={{ padding:'0 24px 22px',borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ paddingTop:'18px' }}>
                  {s.body && <p style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',lineHeight:'1.85',whiteSpace:'pre-line',marginBottom:s.items?'14px':'0' }}>{s.body}</p>}
                  {s.items && (
                    <ul style={{ paddingLeft:'20px',margin:'0 0 12px' }}>
                      {s.items.map((item,j)=>(
                        <li key={j} style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',lineHeight:'1.85',marginBottom:'5px' }}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {s.note && <div style={{ background:'rgba(201,168,76,0.06)',border:'1px solid rgba(201,168,76,0.15)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t2)',lineHeight:'1.7' }}>{s.note}</div>}
                </div>
              </div>
            )}
          </div>
        ))}

        <div style={{ textAlign:'center',paddingTop:'24px',display:'flex',gap:'16px',justifyContent:'center',flexWrap:'wrap' }}>
          <Link to="/terms" style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--gold)',textDecoration:'none',letterSpacing:'2px',opacity:.8 }}>TERMS OF SERVICE</Link>
          <Link to="/" style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',textDecoration:'none',letterSpacing:'2px' }}>BACK TO HOME</Link>
        </div>
      </div>
    </div>
  );
}
