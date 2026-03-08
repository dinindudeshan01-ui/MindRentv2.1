import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Experts from './pages/Experts';
import HowItWorks from './pages/HowItWorks';
import GhostSystem from './pages/GhostSystem';
import Auth from './pages/Auth';
import AdminLogin from './pages/AdminLogin';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import ExpertProfile from './pages/ExpertProfile';
import Booking from './pages/Booking';
import CustomerDashboard from './pages/dashboards/CustomerDashboard';
import ExpertDashboard from './pages/dashboards/ExpertDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import NotFound from './pages/NotFound';

function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== role) return <Navigate to={`/dashboard/${user.role}`} replace />;
  return children;
}

function Footer() {
  const colHead = { fontFamily:"'JetBrains Mono',monospace", fontSize:'11px', fontWeight:'500', letterSpacing:'2px', color:'rgba(255,255,255,0.55)', marginBottom:'20px', display:'flex', alignItems:'center', gap:'6px' };
  const colLink = { fontFamily:"'Inter',sans-serif", fontSize:'13px', color:'rgba(255,255,255,0.28)', textDecoration:'none', display:'block', marginBottom:'10px', letterSpacing:'.3px', transition:'color .2s', cursor:'pointer' };
  return (
    <footer style={{ background:'#07050F', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
      {/* 4-col section matching reference */}
      <div style={{ maxWidth:'1240px', margin:'0 auto', padding:'64px 40px 48px', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'40px' }}>
        {/* Col 1 — About */}
        <div>
          <div style={colHead}><span style={{ color:'rgba(201,168,76,0.5)' }}>//</span> ABOUT MINDRENT</div>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:'13px', color:'rgba(255,255,255,0.28)', lineHeight:'1.85', marginBottom:'16px' }}>
            The world's most expert-friendly platform. Verified specialists across medicine, law, psychology, technology and more. Experts keep 97% of every session — always.
          </p>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'10px', color:'rgba(201,168,76,0.5)', letterSpacing:'1px' }}>Est. February 2026 · Sri Lanka</div>
        </div>
        {/* Col 2 — Platform */}
        <div>
          <div style={colHead}><span style={{ color:'rgba(123,63,190,0.6)' }}>//</span> THE PLATFORM</div>
          {[{to:'/experts',l:'Find Experts'},{to:'/how',l:'How It Works'},{to:'/ghost',l:'Ghost System'},{to:'/auth',l:'Join as Expert'},{to:'/auth',l:'Sign In'}].map(x=>(
            <Link key={x.l} to={x.to} style={colLink} onMouseEnter={e=>e.currentTarget.style.color='rgba(201,168,76,0.8)'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.28)'}>{x.l}</Link>
          ))}
        </div>
        {/* Col 3 — Specializations */}
        <div>
          <div style={colHead}><span style={{ color:'rgba(59,130,246,0.5)' }}>//</span> SPECIALIZATIONS</div>
          {['Medicine & Health','Legal Services','Psychology','Technology','Financial Advisory','Business Strategy','Education','Creative Direction'].map(s=>(
            <div key={s} style={{ ...colLink, cursor:'default' }}>{s}</div>
          ))}
        </div>
        {/* Col 4 — Links */}
        <div>
          <div style={colHead}><span style={{ color:'rgba(16,185,129,0.5)' }}>//</span> LINKS</div>
          {[{to:'/privacy-policy',l:'Privacy Policy'},{to:'/terms',l:'Terms of Service'}].map(x=>(
            <Link key={x.l} to={x.to} style={colLink} onMouseEnter={e=>e.currentTarget.style.color='rgba(201,168,76,0.8)'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.28)'}>{x.l}</Link>
          ))}
          <a href="mailto:mindrentapp@gmail.com" style={colLink} onMouseEnter={e=>e.currentTarget.style.color='rgba(201,168,76,0.8)'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.28)'}>mindrentapp@gmail.com</a>
          <div style={{ marginTop:'20px' }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'9px', color:'rgba(255,255,255,0.15)', letterSpacing:'2px', marginBottom:'8px' }}>CLAUDE AI STATUS</div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'7px', background:'rgba(16,185,129,0.07)', border:'1px solid rgba(16,185,129,0.18)', borderRadius:'4px', padding:'5px 12px' }}>
              <div style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#10B981', boxShadow:'0 0 8px #10B981' }}/>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'9px', color:'#10B981', letterSpacing:'1.5px' }}>ACTIVE</span>
            </div>
          </div>
        </div>
      </div>
      {/* Bottom bar */}
      <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', padding:'20px 40px', maxWidth:'1240px', margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'9px', color:'rgba(255,255,255,0.15)', letterSpacing:'1.5px' }}>
          © 2026 MINDRENT. ALL RIGHTS RESERVED.
        </div>
        <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'9px', color:'rgba(255,255,255,0.12)', letterSpacing:'1px' }}>
          97% TO EXPERTS · ALWAYS · THE IMMORTALITY PLATFORM
        </div>
      </div>
    </footer>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
      <Route path="/experts" element={<><Navbar /><Experts /><Footer /></>} />
      <Route path="/how" element={<><Navbar /><HowItWorks /><Footer /></>} />
      <Route path="/ghost" element={<><Navbar /><GhostSystem /><Footer /></>} />
      <Route path="/auth" element={user ? <Navigate to={`/dashboard/${user.role}`} replace /> : <Auth />} />
      <Route path="/mr-admin-9x72k" element={<AdminLogin />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/expert/:id" element={<><Navbar /><ExpertProfile /><Footer /></>} />
      <Route path="/booking/:expertId" element={<><Navbar /><Booking /></>} />
      <Route path="/dashboard/customer" element={<Protected role="customer"><CustomerDashboard /></Protected>} />
      <Route path="/dashboard/expert" element={<Protected role="expert"><ExpertDashboard /></Protected>} />
      <Route path="/dashboard/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
