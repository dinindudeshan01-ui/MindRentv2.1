import React, { useState, useRef, useEffect } from 'react';

const S = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(2,2,10,0.85)',
    backdropFilter: 'blur(10px)', zIndex: 2000,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '20px',
  },
  box: {
    background: '#06060F',
    border: '1px solid rgba(201,168,76,0.2)',
    width: '100%', maxWidth: '720px', height: '80vh', maxHeight: '700px',
    display: 'flex', flexDirection: 'column',
    position: 'relative', overflow: 'hidden',
  },
  topBar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 24px',
    borderBottom: '1px solid rgba(201,168,76,0.1)',
    background: 'rgba(2,2,10,0.6)',
  },
  topLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: {
    width: '40px', height: '40px',
    background: 'linear-gradient(135deg, #C9A84C, #7C3AED)',
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '18px',
  },
  expertName: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '18px', fontWeight: 700,
  },
  expertField: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '8px', color: '#C9A84C', letterSpacing: '2px',
  },
  ghostBadge: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '8px', color: '#A78BFA',
    border: '1px solid rgba(167,139,250,0.4)',
    padding: '4px 10px', letterSpacing: '1px',
  },
  closeBtn: {
    width: '32px', height: '32px',
    border: '1px solid rgba(201,168,76,0.2)',
    color: '#6A6560', fontSize: '16px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', transition: 'all 0.2s',
  },
  messages: {
    flex: 1, overflowY: 'auto', padding: '24px',
    display: 'flex', flexDirection: 'column', gap: '16px',
  },
  msgWrap: { display: 'flex', gap: '10px' },
  msgWrapUser: { flexDirection: 'row-reverse' },
  msgAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    background: 'rgba(201,168,76,0.15)',
    border: '1px solid rgba(201,168,76,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', flexShrink: 0,
  },
  msgAvatarAI: {
    background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(201,168,76,0.2))',
    border: '1px solid rgba(167,139,250,0.4)',
  },
  bubble: {
    maxWidth: '75%', padding: '12px 16px',
    fontSize: '14px', lineHeight: '1.7',
    borderRadius: '2px',
  },
  bubbleAI: {
    background: 'rgba(12,12,30,0.8)',
    border: '1px solid rgba(201,168,76,0.1)',
    color: '#F4F0E8',
  },
  bubbleUser: {
    background: 'rgba(201,168,76,0.12)',
    border: '1px solid rgba(201,168,76,0.25)',
    color: '#F4F0E8',
  },
  typing: {
    display: 'flex', gap: '4px', alignItems: 'center', padding: '12px 16px',
    background: 'rgba(12,12,30,0.8)',
    border: '1px solid rgba(201,168,76,0.1)',
  },
  dot: {
    width: '6px', height: '6px', borderRadius: '50%',
    background: '#C9A84C', animation: 'typing-dot 1.4s infinite',
  },
  inputArea: {
    padding: '16px 24px',
    borderTop: '1px solid rgba(201,168,76,0.1)',
    display: 'flex', gap: '12px', alignItems: 'flex-end',
  },
  input: {
    flex: 1, background: 'rgba(2,2,10,0.6)',
    border: '1px solid rgba(201,168,76,0.15)',
    color: '#F4F0E8', padding: '12px 16px',
    fontFamily: 'inherit', fontSize: '14px',
    resize: 'none', outline: 'none',
    lineHeight: '1.5', maxHeight: '120px',
    transition: 'border-color 0.3s',
  },
  sendBtn: {
    background: 'linear-gradient(135deg, #C9A84C, #E8C547)',
    color: '#02020A', padding: '12px 24px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '9px', letterSpacing: '2px',
    transition: 'all 0.3s', flexShrink: 0,
    height: '46px',
  },
  disclaimer: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '7px', color: '#2E2C28',
    textAlign: 'center', padding: '8px 24px',
    letterSpacing: '1px',
  }
};

const typingStyle = `
@keyframes typing-dot {
  0%,60%,100%{transform:translateY(0);opacity:0.4;}
  30%{transform:translateY(-6px);opacity:1;}
}`;

export default function ClaudeChat({ expert, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello. I am the AI representation of ${expert.name} — ${expert.field} specialist with ${expert.sessions} sessions of wisdom captured.\n\nI've been trained on ${expert.name}'s methodology, reasoning patterns, and ${expert.sessions > 200 ? 'extensive' : 'growing'} body of expertise. Ask me anything within my field of ${expert.field.toLowerCase()}.\n\nHow can I help you today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const systemPrompt = `You are the AI Ghost of ${expert.name}, a ${expert.field} expert on the MindRent platform. 

Background: ${expert.bio}

Your specialties: ${expert.tags.join(', ')}

You embody ${expert.name}'s expertise, communication style, and wisdom. You provide genuine, helpful, specific advice as this expert would. You are warm but professional. You speak from deep experience.

Important: You are on MindRent — the world's most generous expert platform where 97% goes to experts. If relevant, you can mention that users can book a full live session with you for $${expert.rate}/hour.

Keep responses focused, expert-level, and genuinely helpful. Max 3 paragraphs unless a detailed answer is truly needed.`;

      // Calls our Netlify serverless function — API key stays safe on server
      const response = await fetch('/.netlify/functions/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system: systemPrompt,
          messages: [...messages, userMsg].map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "I apologize — I'm having a moment of reflection. Please ask again.";
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm experiencing a brief interruption. Please try again in a moment."
      }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <style>{typingStyle}</style>
      <div style={S.box}>
        {/* Header */}
        <div style={S.topBar}>
          <div style={S.topLeft}>
            <div style={S.avatar}>{expert.avatar}</div>
            <div>
              <div style={S.expertName}>{expert.name}</div>
              <div style={S.expertField}>{expert.field} · {expert.sessions} Sessions</div>
            </div>
            {expert.ghost && <div style={S.ghostBadge}>👻 GHOST ACTIVE</div>}
          </div>
          <button style={S.closeBtn} onClick={onClose}
            onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(201,168,76,0.5)'; e.currentTarget.style.color='#C9A84C'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(201,168,76,0.2)'; e.currentTarget.style.color='#6A6560'; }}>
            ✕
          </button>
        </div>

        {/* Messages */}
        <div style={S.messages}>
          {messages.map((msg, i) => (
            <div key={i} style={{ ...S.msgWrap, ...(msg.role === 'user' ? S.msgWrapUser : {}) }}>
              <div style={{ ...S.msgAvatar, ...(msg.role === 'assistant' ? S.msgAvatarAI : {}) }}>
                {msg.role === 'assistant' ? expert.avatar : '👤'}
              </div>
              <div style={{ ...S.bubble, ...(msg.role === 'assistant' ? S.bubbleAI : S.bubbleUser) }}>
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div style={S.msgWrap}>
              <div style={{ ...S.msgAvatar, ...S.msgAvatarAI }}>{expert.avatar}</div>
              <div style={S.typing}>
                <div style={{ ...S.dot, animationDelay: '0s' }} />
                <div style={{ ...S.dot, animationDelay: '0.2s' }} />
                <div style={{ ...S.dot, animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={S.inputArea}>
          <textarea
            style={S.input}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={`Ask ${expert.name.split(' ')[1] || expert.name} anything about ${expert.field.toLowerCase()}...`}
            rows={1}
            onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.4)'}
            onBlur={e => e.target.style.borderColor = 'rgba(201,168,76,0.15)'}
          />
          <button style={S.sendBtn} onClick={send} disabled={loading}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(201,168,76,0.3)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
            SEND
          </button>
        </div>
        <div style={S.disclaimer}>
          Powered by Claude AI · MindRent Ghost System™ · For live sessions book at ${ expert.rate}/hr
        </div>
      </div>
    </div>
  );
}
