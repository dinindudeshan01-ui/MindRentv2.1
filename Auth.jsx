import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signInWithGoogle, saveUserToDB, createEmailUser, getUserFromDB, auth, sendPasswordReset } from '../firebase';
import { sendOTPEmail, sendWelcomeEmail, sendExpertWelcomeEmail } from '../services/emailService';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { StarField, RadialGlow, Aurora } from '../components/Backgrounds';
import { Icon } from '../components/Icons';

const ROLES = [
  { id:'customer', icon:'user',  title:'I Need Expert Help',    sub:'Find and book verified specialists', color:'#3B82F6' },
  { id:'expert',   icon:'brain', title:'I Am an Expert',        sub:'Share knowledge · Earn 97% commission', color:'var(--gold)' },
];

function DarkInput({ label, type='text', value, onChange, placeholder, iconName, hint }) {
  const [foc, setFoc] = useState(false);
  return (
    <div style={{ marginBottom:'16px' }}>
      <label style={{ display:'block', fontFamily:'var(--f-mono)', fontSize:'9px', letterSpacing:'2px', color:'var(--t3)', marginBottom:'8px' }}>{label}</label>
      <div style={{ display:'flex', alignItems:'center', background:'rgba(255,255,255,0.04)', border:`1px solid ${foc?'rgba(201,168,76,0.5)':'rgba(255,255,255,0.08)'}`, borderRadius:'8px', overflow:'hidden', transition:'border .2s' }}>
        {iconName && (
          <div style={{ padding:'0 14px', color:'var(--t3)', flexShrink:0, display:'flex' }}>
            <Icon name={iconName} size={14}/>
          </div>
        )}
        <input type={type} value={value} onChange={onChange} placeholder={placeholder}
          onFocus={()=>setFoc(true)} onBlur={()=>setFoc(false)}
          style={{ flex:1, padding:'13px 16px 13px '+(iconName?'0':'16px'), fontSize:'14px', border:'none', outline:'none', background:'transparent', fontFamily:'var(--f-body)', color:'var(--t1)' }}/>
      </div>
      {hint && <div style={{ fontFamily:'var(--f-mono)', fontSize:'8px', color:'var(--t3)', letterSpacing:'1px', marginTop:'5px' }}>{hint}</div>}
    </div>
  );
}

export default function Auth() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [step, setStep]       = useState('role');
  const [role, setRole]       = useState('');
  const [isNew, setIsNew]     = useState(true);
  const [form, setForm]       = useState({ name:'', email:'', phone:'' });
  const [pw, setPw]           = useState('');
  const [otp, setOtp]         = useState(['','','','','','']);
  const [genOtp, setGenOtp]   = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [load, setLoad]       = useState(false);
  const [err, setErr]         = useState('');
  const [agreed, setAgreed]   = useState(false);
  const [googleUid, setGoogleUid] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const otpRefs = useRef([]);

  const accentColor = ROLES.find(r=>r.id===role)?.color || 'var(--gold)';

  const card = {
    background:'rgba(13,10,31,0.85)', backdropFilter:'blur(24px)',
    border:'1px solid rgba(201,168,76,0.15)', borderRadius:'16px',
    padding:'36px', width:'100%', maxWidth:'440px',
    boxShadow:'0 40px 80px rgba(0,0,0,0.5)',
  };

  const completeSignup = async () => {
    setLoad(true);
    try {
      const name = form.name || form.email.split('@')[0];
      const realUid = googleUid || await createEmailUser(form.email, pw);
      if (!realUid) { setLoad(false); return setErr('Account creation failed. Please try again.'); }
      await saveUserToDB(realUid, { name, email:form.email, role, verified:true, uid:realUid, loginMethod:googleUid?'google':'email', phone:form.phone||'' });
      role==='expert' ? await sendExpertWelcomeEmail(form.email,name) : await sendWelcomeEmail(form.email,name);
      login({ name, email:form.email, role, verified:true, uid:realUid });
      setPw(''); setLoad(false); setStep('done');
      setTimeout(()=>nav(`/dashboard/${role}`), 2000);
    } catch(e) { setLoad(false); setErr('Something went wrong. Please try again.'); }
  };

  const handleFormNext = async () => {
    if (!form.email) return setErr('Please enter your email address');
    if (!pw)         return setErr('Please enter a password');
    if (!agreed)     return setErr('Please agree to the Terms of Service and Privacy Policy');
    setErr(''); setLoad(true);

    if (!isNew) {
      try {
        const result = await signInWithEmailAndPassword(auth, form.email, pw);
        const dbData = await getUserFromDB(result.user.uid);
        if (!dbData) { setLoad(false); return setErr('Account not found. Please create a new account.'); }
        login({ name:dbData.name||form.email.split('@')[0], email:form.email, role:dbData.role, verified:dbData.verified||false, uid:result.user.uid, photo:dbData.photo||null });
        setPw(''); setLoad(false);
        nav(`/dashboard/${dbData.role}`);
      } catch(e) {
        setLoad(false);
        setErr(['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(e.code)
          ? 'Incorrect email or password.' : 'Sign-in failed. Please try again.');
      }
      return;
    }

    const code = String(Math.floor(100000+Math.random()*900000));
    setGenOtp(code);
    const sent = await sendOTPEmail(form.email, form.name, code);
    setEmailSent(sent); setLoad(false); setStep('otp');
  };

  const handleOtpVerify = () => {
    if (otp.join('')!==genOtp) return setErr('Incorrect code. Please try again.');
    setErr('');
    completeSignup();
  };

  const handleOtpKey = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next=[...otp]; next[i]=val.slice(-1); setOtp(next);
    if (val && i<5) otpRefs.current[i+1]?.focus();
  };

  const handleForgotPassword = async () => {
    if (!form.email) return setErr('Enter your email address above first');
    setErr(''); setLoad(true);
    const ok = await sendPasswordReset(form.email);
    setLoad(false);
    if (ok) setResetSent(true);
    else setErr('Could not send reset email. Check the address and try again.');
  };

  const Label = ({children}) => (
    <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', letterSpacing:'2.5px', color:'var(--t3)', marginBottom:'8px' }}>{children}</div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'var(--void)', display:'flex', alignItems:'center', justifyContent:'center', padding:'90px 20px 60px', position:'relative', overflow:'hidden' }}>
      <StarField style={{ opacity:.5 }}/>
      <Aurora style={{ opacity:.6 }}/>
      <RadialGlow color="rgba(123,63,190,0.15)" size="50%" top="50%" left="50%"/>
      <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:'440px' }}>

        {/* Logo */}
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'36px', justifyContent:'center', textDecoration:'none' }}>
          <div style={{ position:'relative', width:'36px', height:'36px' }}>
            <svg width="36" height="36" style={{ position:'absolute', animation:'spinCW 10s linear infinite' }}>
              <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(201,168,76,0.4)" strokeWidth="1" strokeDasharray="6 3"/>
            </svg>
            <div style={{ position:'absolute', inset:'6px', background:'linear-gradient(135deg,var(--gold),var(--purple))', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontFamily:'var(--f-head)', fontSize:'12px', fontWeight:'700', color:'#fff' }}>M</span>
            </div>
          </div>
          <div>
            <div style={{ fontFamily:'var(--f-head)', fontSize:'18px', fontWeight:'700', letterSpacing:'2px', color:'var(--t1)', lineHeight:1 }}>MINDRENT</div>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:'7px', letterSpacing:'3px', color:'var(--gold)', opacity:.7 }}>EXPERT PLATFORM</div>
          </div>
        </Link>

        {/* ── ROLE ── */}
        {step==='role' && (
          <div style={card}>
            <div style={{ marginBottom:'28px' }}>
              <h2 style={{ fontFamily:'var(--f-head)', fontSize:'26px', fontWeight:'700', letterSpacing:'-0.5px', color:'var(--t1)', marginBottom:'6px' }}>Welcome</h2>
              <p style={{ fontFamily:'var(--f-body)', fontSize:'14px', color:'var(--t2)' }}>How would you like to use MindRent?</p>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
              {ROLES.map(r=>(
                <div key={r.id} onClick={()=>{setRole(r.id);setStep('form');}}
                  style={{ display:'flex', alignItems:'center', gap:'16px', padding:'18px 20px', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'10px', cursor:'pointer', transition:'all .25s', background:'rgba(255,255,255,0.02)' }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=`${r.color}40`;e.currentTarget.style.background=`${r.color}08`;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.07)';e.currentTarget.style.background='rgba(255,255,255,0.02)';}}>
                  <div style={{ width:'42px',height:'42px',borderRadius:'10px',background:`${r.color}15`,border:`1px solid ${r.color}25`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                    <Icon name={r.icon} size={18} color={r.color}/>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontFamily:'var(--f-head)', fontSize:'15px', fontWeight:'600', letterSpacing:'.5px', color:'var(--t1)' }}>{r.title}</div>
                    <div style={{ fontFamily:'var(--f-body)', fontSize:'12px', color:'var(--t3)', marginTop:'2px' }}>{r.sub}</div>
                  </div>
                  <Icon name="arrow" size={14} color="var(--t3)"/>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── FORM ── */}
        {step==='form' && (
          <div style={card}>
            <button onClick={()=>setStep('role')} style={{ display:'flex',alignItems:'center',gap:'6px',fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'2px',color:'var(--t3)',background:'none',border:'none',cursor:'pointer',padding:'0',marginBottom:'24px' }}>
              <Icon name="arrow" size={12} color="var(--t3)" style={{transform:'rotate(180deg)'}}/> BACK
            </button>

            <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'24px' }}>
              <div style={{ width:'40px',height:'40px',borderRadius:'10px',background:`${accentColor}15`,border:`1px solid ${accentColor}25`,display:'flex',alignItems:'center',justifyContent:'center' }}>
                <Icon name={ROLES.find(r=>r.id===role)?.icon||'user'} size={18} color={accentColor}/>
              </div>
              <div>
                <h2 style={{ fontFamily:'var(--f-head)', fontSize:'20px', fontWeight:'700', letterSpacing:'.5px', color:'var(--t1)', marginBottom:'2px' }}>
                  {isNew ? 'Create Account' : 'Welcome Back'}
                </h2>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:'9px', color:'var(--t3)', letterSpacing:'2px', textTransform:'uppercase' }}>
                  {isNew ? `Joining as ${role}` : `Signing in as ${role}`}
                </div>
              </div>
            </div>

            {/* Google */}
            <button onClick={async()=>{
              if(!agreed) return setErr('Please agree to Terms & Privacy Policy first');
              setErr(''); setLoad(true);
              try {
                const ud = await signInWithGoogle();
                setGoogleUid(ud.uid);
                const isNew = await saveUserToDB(ud.uid,{name:ud.name,email:ud.email,photo:ud.photo,uid:ud.uid,role,verified:true,loginMethod:'google'});
                if (isNew) role==='expert'?await sendExpertWelcomeEmail(ud.email,ud.name):await sendWelcomeEmail(ud.email,ud.name);
                login({...ud,role,verified:true});
                setStep('done');
                setTimeout(()=>nav(`/dashboard/${role}`),2000);
              } catch(e){setErr('Google sign-in failed. Try email instead.');}
              setLoad(false);
            }} disabled={load} style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:'10px',padding:'13px',fontSize:'14px',fontWeight:'600',background:'rgba(255,255,255,0.06)',color:'var(--t1)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'8px',cursor:'pointer',fontFamily:'var(--f-body)',transition:'all .2s',marginBottom:'16px' }}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.09)';e.currentTarget.style.borderColor='rgba(255,255,255,0.18)';}}
              onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.06)';e.currentTarget.style.borderColor='rgba(255,255,255,0.1)';}}>
              <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              Continue with Google
            </button>

            <div style={{ display:'flex',alignItems:'center',gap:'12px',marginBottom:'18px' }}>
              <div style={{ flex:1,height:'1px',background:'rgba(255,255,255,0.06)' }}/>
              <span style={{ fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--t3)',letterSpacing:'2px' }}>OR EMAIL</span>
              <div style={{ flex:1,height:'1px',background:'rgba(255,255,255,0.06)' }}/>
            </div>

            {isNew && <DarkInput label="FULL NAME" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your full name" iconName="user"/>}
            <DarkInput label="EMAIL ADDRESS" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" iconName="globe"/>
            <DarkInput label="PASSWORD" type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Minimum 8 characters" iconName="lock"/>

            {/* Forgot password */}
            {!isNew && (
              <div style={{ textAlign:'right', marginTop:'-10px', marginBottom:'14px' }}>
                {resetSent
                  ? <span style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'#10B981',letterSpacing:'1px' }}>RESET EMAIL SENT</span>
                  : <span onClick={handleForgotPassword} style={{ fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--gold)',letterSpacing:'1.5px',cursor:'pointer',opacity:.7 }}
                      onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=.7}>
                      FORGOT PASSWORD?
                    </span>
                }
              </div>
            )}

            {/* T&C */}
            <div style={{ display:'flex',alignItems:'flex-start',gap:'10px',marginBottom:'16px',padding:'12px 14px',background:'rgba(255,255,255,0.03)',borderRadius:'8px',border:'1px solid rgba(255,255,255,0.06)' }}>
              <input type="checkbox" id="legal" checked={agreed} onChange={e=>setAgreed(e.target.checked)}
                style={{ marginTop:'1px',width:'14px',height:'14px',accentColor:'var(--gold)',flexShrink:0,cursor:'pointer' }}/>
              <label htmlFor="legal" style={{ fontFamily:'var(--f-body)',fontSize:'12px',color:'var(--t3)',lineHeight:'1.65',cursor:'pointer' }}>
                I agree to MindRent's{' '}
                <Link to="/terms" target="_blank" style={{ color:'var(--gold)',fontWeight:'600' }}>Terms of Service</Link>
                {' '}and{' '}
                <Link to="/privacy-policy" target="_blank" style={{ color:'var(--gold)',fontWeight:'600' }}>Privacy Policy</Link>
              </label>
            </div>

            {err && <div style={{ background:'rgba(220,38,38,0.08)',border:'1px solid rgba(220,38,38,0.2)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-body)',fontSize:'13px',color:'#FCA5A5',marginBottom:'14px' }}>{err}</div>}

            <button onClick={handleFormNext} disabled={load} style={{ width:'100%',background:`linear-gradient(135deg,var(--gold),var(--purple))`,color:'#fff',border:'none',padding:'14px',borderRadius:'8px',fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'700',letterSpacing:'2px',cursor:load?'not-allowed':'pointer',opacity:load?.7:1,transition:'all .25s',boxShadow:'0 4px 20px rgba(201,168,76,0.25)' }}>
              {load?(isNew?'SENDING CODE...':'SIGNING IN...'):(isNew?'CONTINUE':'SIGN IN')}
            </button>

            <p style={{ textAlign:'center',fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'1px',marginTop:'16px' }}>
              {isNew?'HAVE AN ACCOUNT? ':'NEW TO MINDRENT? '}
              <span style={{ color:'var(--gold)',fontWeight:'600',cursor:'pointer' }} onClick={()=>{setIsNew(!isNew);setErr('');}}>
                {isNew?'SIGN IN':'CREATE ACCOUNT'}
              </span>
            </p>
          </div>
        )}

        {/* ── OTP ── */}
        {step==='otp' && (
          <div style={card}>
            <div style={{ textAlign:'center', marginBottom:'28px' }}>
              <div style={{ width:'56px',height:'56px',borderRadius:'50%',background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.25)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px' }}>
                <Icon name="bolt" size={22} color="var(--gold)"/>
              </div>
              <h2 style={{ fontFamily:'var(--f-head)',fontSize:'22px',fontWeight:'700',letterSpacing:'.5px',color:'var(--t1)',marginBottom:'8px' }}>Check Your Email</h2>
              <p style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',lineHeight:'1.7' }}>
                We sent a 6-digit code to<br/><strong style={{ color:'var(--gold)' }}>{form.email}</strong>
              </p>
            </div>

            {!emailSent && <div style={{ background:'rgba(234,179,8,0.08)',border:'1px solid rgba(234,179,8,0.2)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-mono)',fontSize:'9px',color:'#FCD34D',letterSpacing:'1px',marginBottom:'16px',textAlign:'center' }}>EMAIL SERVICE NOT CONFIGURED — CHECK EMAILJS SETUP</div>}
            {emailSent && <div style={{ background:'rgba(16,185,129,0.07)',border:'1px solid rgba(16,185,129,0.2)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-mono)',fontSize:'9px',color:'#6EE7B7',letterSpacing:'1px',marginBottom:'16px',textAlign:'center' }}>VERIFICATION CODE SENT</div>}

            <div style={{ display:'flex',gap:'8px',justifyContent:'center',marginBottom:'24px' }}>
              {otp.map((d,i)=>(
                <input key={i} ref={el=>otpRefs.current[i]=el} type="text" inputMode="numeric" maxLength={1} value={d}
                  onChange={e=>handleOtpKey(i,e.target.value)}
                  onKeyDown={e=>{if(e.key==='Backspace'&&!d&&i>0)otpRefs.current[i-1]?.focus();}}
                  style={{ width:'46px',height:'54px',textAlign:'center',fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',color:d?'var(--gold)':'var(--t1)',background:d?'rgba(201,168,76,0.08)':'rgba(255,255,255,0.04)',border:`1px solid ${d?'rgba(201,168,76,0.4)':'rgba(255,255,255,0.1)'}`,borderRadius:'8px',outline:'none',transition:'all .2s' }}/>
              ))}
            </div>

            {err && <div style={{ background:'rgba(220,38,38,0.08)',border:'1px solid rgba(220,38,38,0.2)',borderRadius:'8px',padding:'10px 14px',fontFamily:'var(--f-body)',fontSize:'13px',color:'#FCA5A5',marginBottom:'14px',textAlign:'center' }}>{err}</div>}

            <button onClick={handleOtpVerify} disabled={otp.join('').length<6||load}
              style={{ width:'100%',background:'linear-gradient(135deg,var(--gold),var(--purple))',color:'#fff',border:'none',padding:'14px',borderRadius:'8px',fontFamily:'var(--f-head)',fontSize:'13px',fontWeight:'700',letterSpacing:'2px',cursor:otp.join('').length<6?'not-allowed':'pointer',opacity:otp.join('').length<6?.4:1,transition:'all .25s' }}>
              {load?'CREATING ACCOUNT...':'VERIFY & CONTINUE'}
            </button>

            <p style={{ textAlign:'center',fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--t3)',letterSpacing:'1px',marginTop:'14px' }}>
              DIDN'T GET IT?{' '}
              <span style={{ color:'var(--gold)',cursor:'pointer' }} onClick={async()=>{
                const c=String(Math.floor(100000+Math.random()*900000));
                setGenOtp(c);setOtp(['','','','','','']);setErr('');
                const s=await sendOTPEmail(form.email,form.name,c);setEmailSent(s);
              }}>RESEND</span>
            </p>
          </div>
        )}

        {/* ── DONE ── */}
        {step==='done' && (
          <div style={{ ...card, textAlign:'center' }}>
            <div style={{ width:'64px',height:'64px',borderRadius:'50%',background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.3)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px',boxShadow:'0 0 40px rgba(201,168,76,0.2)',animation:'glowPulse 2s ease-in-out infinite' }}>
              <Icon name="check" size={28} color="var(--gold)"/>
            </div>
            <h2 style={{ fontFamily:'var(--f-head)',fontSize:'24px',fontWeight:'700',letterSpacing:'.5px',color:'var(--t1)',marginBottom:'8px' }}>Welcome to MindRent</h2>
            <p style={{ fontFamily:'var(--f-body)',fontSize:'14px',color:'var(--t2)',marginBottom:'28px' }}>
              Account created, {form.name||'friend'}. Redirecting to your dashboard...
            </p>
            <div style={{ height:'3px',background:'rgba(255,255,255,0.06)',borderRadius:'100px',overflow:'hidden' }}>
              <div style={{ height:'100%',background:'linear-gradient(90deg,var(--gold),var(--purple))',borderRadius:'100px',animation:'progress 2s ease forwards' }}/>
            </div>
            <style>{`@keyframes progress{from{width:0}to{width:100%}}`}</style>
          </div>
        )}
      </div>
    </div>
  );
}
