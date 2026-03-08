import React from 'react';
// Thin-stroke geometric SVG icons matching the reference design style

const paths = {
  medicine:    <><circle cx="12" cy="12" r="9" strokeWidth="1.2"/><path d="M12 7v10M7 12h10" strokeWidth="1.5"/></>,
  legal:       <><path d="M12 3v18M4 9h16M6 9 4 15h4M18 9l-2 6h4" strokeWidth="1.2"/><path d="M8 21h8" strokeWidth="1.2"/></>,
  psychology:  <><circle cx="12" cy="8" r="4" strokeWidth="1.2"/><path d="M8 12c0 2 1.5 4 4 5s4-3 4-5" strokeWidth="1.2"/><path d="M10 17v4M14 17v4" strokeWidth="1.2"/></>,
  technology:  <><rect x="2" y="5" width="20" height="14" rx="2" strokeWidth="1.2"/><path d="M8 10l3 3-3 3M13 16h4" strokeWidth="1.5"/></>,
  finance:     <><path d="M3 18l4-7 4 4 4-5 4 4" strokeWidth="1.5"/><path d="M3 21h18" strokeWidth="1.2"/></>,
  education:   <><path d="M12 3L2 8l10 5 10-5z" strokeWidth="1.2"/><path d="M2 18l10 5 10-5M2 13l10 5 10-5" strokeWidth="1.2"/></>,
  business:    <><rect x="2" y="8" width="20" height="13" rx="1" strokeWidth="1.2"/><path d="M8 8V6a2 2 0 014 0v2M12 13v3" strokeWidth="1.2"/><circle cx="12" cy="13" r="1.5" strokeWidth="1.2"/></>,
  creative:    <><circle cx="13" cy="11" r="2" strokeWidth="1.2"/><path d="M12 20l7-7 2 2-7 7z" strokeWidth="1.2"/><path d="M3 3l6 6M2 12h4M12 2v4" strokeWidth="1.2"/></>,
  search:      <><circle cx="11" cy="11" r="7" strokeWidth="1.2"/><path d="M20 20l-4-4" strokeWidth="1.5"/></>,
  calendar:    <><rect x="3" y="4" width="18" height="18" rx="2" strokeWidth="1.2"/><path d="M16 2v4M8 2v4M3 10h18" strokeWidth="1.2"/></>,
  shield:      <><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10C8.5 19.5 5 16 5 11V6z" strokeWidth="1.2"/><path d="M9 12l2 2 4-4" strokeWidth="1.5"/></>,
  star:        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" strokeWidth="1.2"/>,
  video:       <><path d="M15 10l5-3v10l-5-3z" strokeWidth="1.2"/><rect x="2" y="7" width="13" height="10" rx="2" strokeWidth="1.2"/></>,
  mic:         <><rect x="9" y="2" width="6" height="11" rx="3" strokeWidth="1.2"/><path d="M5 10a7 7 0 0014 0M12 19v3M8 22h8" strokeWidth="1.2"/></>,
  chat:        <><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeWidth="1.2"/></>,
  arrow:       <><path d="M5 12h14M12 5l7 7-7 7" strokeWidth="1.5"/></>,
  arrowUpRight:<><path d="M7 17L17 7M7 7h10v10" strokeWidth="1.5"/></>,
  check:       <path d="M20 6L9 17l-5-5" strokeWidth="1.8"/>,
  brain:       <><path d="M9 3a5 5 0 00-5 5v1a3 3 0 003 3h1v4h8v-4h1a3 3 0 003-3V8a5 5 0 00-5-5" strokeWidth="1.2"/><path d="M9 9h6M12 3v4" strokeWidth="1.2"/></>,
  infinity:    <path d="M12 12c-2-2.5-4-4-6-4a4 4 0 000 8c2 0 4-1.5 6-4zm0 0c2 2.5 4 4 6 4a4 4 0 000-8c-2 0-4 1.5-6 4z" strokeWidth="1.2"/>,
  coin:        <><circle cx="12" cy="12" r="9" strokeWidth="1.2"/><path d="M12 7v10M9 9.5h4.5a2 2 0 010 4H9.5a2 2 0 000 4H14" strokeWidth="1.2"/></>,
  user:        <><circle cx="12" cy="8" r="4" strokeWidth="1.2"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" strokeWidth="1.2"/></>,
  chart:       <><path d="M18 20V10M12 20V4M6 20v-6" strokeWidth="1.5"/></>,
  lock:        <><rect x="3" y="11" width="18" height="11" rx="2" strokeWidth="1.2"/><path d="M7 11V7a5 5 0 0110 0v4" strokeWidth="1.2"/></>,
  bolt:        <path d="M13 2L3 14h9l-1 8 10-12h-9z" strokeWidth="1.2"/>,
  globe:       <><circle cx="12" cy="12" r="9" strokeWidth="1.2"/><path d="M2 12h20M12 3a14 14 0 014 9 14 14 0 01-4 9 14 14 0 01-4-9 14 14 0 014-9z" strokeWidth="1.2"/></>,
};

export function Icon({ name, size=20, color='currentColor', strokeColor, style={} }) {
  const el = paths[name];
  if (!el) return null;
  const sc = strokeColor || color;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={sc} strokeLinecap="round" strokeLinejoin="round" style={{ display:'inline-block', flexShrink:0, ...style }}>
      {el}
    </svg>
  );
}

// Circle icon container — matches the reference design
export function IconCircle({ name, size=56, iconSize=22, color='var(--gold)', bg='rgba(201,168,76,0.1)', border='rgba(201,168,76,0.25)', style={}, animated=false }) {
  return (
    <div style={{ position:'relative', width:size, height:size, borderRadius:'50%', background:bg, border:`1px solid ${border}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, ...style }}>
      {animated && (
        <div style={{ position:'absolute', inset:'-4px', borderRadius:'50%', border:'1px dashed rgba(201,168,76,0.2)', animation:'spinCW 8s linear infinite' }}/>
      )}
      <Icon name={name} size={iconSize} color={color}/>
    </div>
  );
}

export default paths;
