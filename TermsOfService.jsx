import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { StarField } from '../components/Backgrounds';

const SECTIONS = [
  {
    n:'OVERVIEW', title:'Agreement to Terms',
    body:'By accessing or using MindRent at mindrentofficial.netlify.app, you agree to be bound by these Terms of Service. If you do not agree, please do not use our platform.\n\nMindRent is an online marketplace connecting customers with verified independent experts across medicine, law, finance, technology, and psychology.',
  },
  {
    n:'01', title:'User Accounts',
    items:['You must be at least 18 years old to register','You are responsible for maintaining the security of your account credentials','You must provide accurate and truthful information during registration','One account per person — creating multiple accounts is prohibited','You must notify us immediately of any unauthorized account access'],
  },
  {
    n:'02', title:'Expert Verification',
    body:'All experts on MindRent are independently verified by our team before being approved. Verification includes:',
    items:['Review of qualifications and professional experience','Identity verification','Profile and bio assessment'],
    note:'MindRent acts as a marketplace only. Experts are independent professionals, not employees of MindRent.',
  },
  {
    n:'03', title:'Customer Responsibilities',
    items:['Provide accurate information when booking sessions','Be respectful and professional with experts','Not record sessions without explicit expert consent','Pay for booked sessions in full','Attend sessions at the confirmed time, or cancel with adequate notice'],
  },
  {
    n:'04', title:'Payments and Fees',
    body:'MindRent charges a 3% platform fee on all sessions. 97% of every session fee goes directly to the expert.',
    items:['All payments processed securely through PayHere','Session fees charged at time of booking','Refunds may be requested within 24 hours of a completed session','We never store your card details — all payment data is handled by PayHere'],
    note:'MindRent is not responsible for disputes between customers and experts regarding payment outside the platform.',
  },
  {
    n:'05', title:'Prohibited Conduct',
    body:'You agree not to:',
    items:['Provide false information or impersonate another person','Use the platform for illegal activities','Harass, abuse, or threaten other users or experts','Attempt to bypass security measures or access another user\'s account','Share session recordings without consent','Solicit experts to work outside the platform to avoid fees'],
    note:'Violation of these rules may result in immediate account suspension or permanent ban.',
  },
  {
    n:'06', title:'Disclaimer of Liability',
    body:'MindRent is a platform that connects users with independent experts. We do not provide medical, legal, financial, or professional advice ourselves.\n\nIMPORTANT: Information from experts on MindRent should not replace professional consultation for critical matters. Always use your own judgment.\n\nMindRent is not liable for any outcomes resulting from advice or services provided by experts on our platform.',
  },
  {
    n:'07', title:'Termination',
    body:'We reserve the right to suspend or terminate your account at any time for violation of these Terms, fraudulent activity, or behaviour that harms the MindRent community. You may also delete your account at any time by contacting mindrentapp@gmail.com.',
  },
  {
    n:'08', title:'Changes to Terms',
    body:'We may update these Terms from time to time. Registered users will be notified by email when significant changes are made. Continued use of MindRent after changes are posted means you accept the updated terms.',
  },
  {
    n:'09', title:'Governing Law',
    body:'These Terms are governed by the laws of Sri Lanka. Any disputes shall be subject to the exclusive jurisdiction of the courts of Sri Lanka.',
  },
  {
    n:'10', title:'Contact Us',
    body:'Email: mindrentapp@gmail.com\nWebsite: mindrentofficial.netlify.app\nCountry: Sri Lanka',
  },
];

export default function TermsOfService() {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ background:'var(--void)', minHeight:'100vh', fontFamily:'var(--f-body)' }}>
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

      <div style={{ position:'relative',background:'linear-gradient(180deg,var(--void) 0%,#0A0720 100%)',padding:'64px 40px 56px',textAlign:'center',overflow:'hidden' }}>
        <StarField style={{ opacity:.5 }}/>
        <div style={{ position:'relative',zIndex:1 }}>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'4px',marginBottom:'12px',opacity:.8 }}>LEGAL_</div>
          <h1 style={{ fontFamily:'var(--f-head)',fontSize:'clamp(32px,5vw,52px)',fontWeight:'700',letterSpacing:'-1px',color:'var(--t1)',marginBottom:'10px' }}>Terms of Service</h1>
          <div style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'2px' }}>LAST UPDATED: MARCH 6, 2026</div>
        </div>
      </div>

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
                  {s.note && <div style={{ background:'rgba(234,179,8,0.06)',border:'1px solid rgba(234,179,8,0.15)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-body)',fontSize:'13px',color:'var(--t2)',lineHeight:'1.7' }}>{s.note}</div>}
                </div>
              </div>
            )}
          </div>
        ))}

        <div style={{ textAlign:'center',paddingTop:'24px',display:'flex',gap:'16px',justifyContent:'center',flexWrap:'wrap' }}>
          <Link to="/privacy-policy" style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--gold)',textDecoration:'none',letterSpacing:'2px',opacity:.8 }}>PRIVACY POLICY</Link>
          <Link to="/" style={{ fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',textDecoration:'none',letterSpacing:'2px' }}>BACK TO HOME</Link>
        </div>
      </div>
    </div>
  );
}
