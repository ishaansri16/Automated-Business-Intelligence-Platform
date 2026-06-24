import React, { useState, useRef, useEffect } from 'react';

const SUGGESTIONS = [
  "Focus on revenue and profit trends",
  "Compare performance across regions",
  "Highlight top and bottom performers",
  "Analyse month-over-month growth",
  "Focus on cost and expense analysis",
  "Identify seasonal patterns in data",
  "Analyse customer segment performance",
  "Focus on operational efficiency",
];

export default function ChatBot({ onInstructionsReady, fileName, confirmedColumns = [] }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hi! 👋 File **${fileName}** is ready.\n\nI'll analyse these columns for you:\n📊 ${confirmedColumns.slice(0, 6).join(', ')}${confirmedColumns.length > 6 ? ` +${confirmedColumns.length - 6} more` : ''}\n\nTell me what the report should focus on — or click a suggestion below!`
    }
  ]);
  const [input, setInput] = useState('');
  const [instructions, setInstructions] = useState([]);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText) return;
    setInput('');
    const newInstructions = [...instructions, userText];
    setInstructions(newInstructions);
    setMessages(prev => [
      ...prev,
      { role: 'user', text: userText },
      {
        role: 'bot',
        text: `Got it! ✅ I'll make sure to focus on: **${userText}**\n\nAnything else? Or click **Generate Report** when you're ready!`
      }
    ]);
  }

  function handleGenerate() {
    const finalInstructions = instructions.length > 0
      ? instructions.join('. ')
      : 'Generate a comprehensive business analysis report covering all key metrics, trends, and insights.';
    onInstructionsReady(finalInstructions);
  }

  return (
    <div style={{
      background: '#fff', border: '0.5px solid rgba(0,0,0,0.1)',
      borderRadius: 14, overflow: 'hidden', marginBottom: 20,
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    }}>
      {/* Header */}
      <div style={{ background: '#1B3A6B', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, background: 'rgba(255,255,255,0.15)',
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
        }}>🤖</div>
        <div>
          <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>Report Assistant</div>
          <div style={{ color: '#8AAAC8', fontSize: 11 }}>Tell me what to focus on in your report</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, background: '#4CAF50', borderRadius: '50%' }}></div>
          <span style={{ color: '#8AAAC8', fontSize: 11 }}>Ready</span>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        height: 260, overflowY: 'auto', padding: '1rem',
        background: '#f9f9f7', display: 'flex', flexDirection: 'column', gap: 10
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'bot' && (
              <div style={{
                width: 28, height: 28, background: '#1B3A6B', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, flexShrink: 0, marginRight: 8, marginTop: 2
              }}>🤖</div>
            )}
            <div style={{
              maxWidth: '75%',
              background: msg.role === 'user' ? '#1B3A6B' : '#fff',
              color: msg.role === 'user' ? '#fff' : '#1a1a1a',
              padding: '10px 14px',
              borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
              fontSize: 13, lineHeight: 1.6,
              border: msg.role === 'bot' ? '0.5px solid rgba(0,0,0,0.08)' : 'none',
              whiteSpace: 'pre-line'
            }}>
              {msg.text.replace(/\*\*(.*?)\*\*/g, '$1')}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div style={{ padding: '10px 1rem', borderTop: '0.5px solid rgba(0,0,0,0.06)', background: '#fff' }}>
        <div style={{ fontSize: 11, color: '#aaa', marginBottom: 7, fontWeight: 500 }}>QUICK SUGGESTIONS</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {SUGGESTIONS.map((s, i) => (
            <button key={i} onClick={() => sendMessage(s)} style={{
              padding: '5px 11px', borderRadius: 20,
              border: '0.5px solid #1B3A6B', background: '#EEF2FF',
              color: '#1B3A6B', fontSize: 11, cursor: 'pointer', fontWeight: 500
            }}>{s}</button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div style={{
        padding: '0.75rem 1rem', borderTop: '0.5px solid rgba(0,0,0,0.08)',
        display: 'flex', gap: 8, background: '#fff'
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Type your focus area or requirement..."
          style={{
            flex: 1, padding: '9px 13px', borderRadius: 8,
            border: '0.5px solid rgba(0,0,0,0.18)', fontSize: 13,
            outline: 'none', background: '#f9f9f7'
          }}
        />
        <button onClick={() => sendMessage()} style={{
          padding: '9px 16px', background: '#1B3A6B', color: '#fff',
          border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer'
        }}>Send</button>
      </div>

      {/* Generate button */}
      <div style={{
        padding: '0.75rem 1rem', borderTop: '0.5px solid rgba(0,0,0,0.08)',
        display: 'flex', gap: 10, background: '#f9f9f7'
      }}>
        <button onClick={handleGenerate} style={{
          flex: 1, padding: '11px', background: '#0F6E56', color: '#fff',
          border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
        }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          Generate Report {instructions.length > 0 ? `(${instructions.length} instruction${instructions.length > 1 ? 's' : ''} added)` : ''}
        </button>
        <button onClick={() => onInstructionsReady('')} style={{
          padding: '11px 18px', background: 'none', color: '#888',
          border: '0.5px solid rgba(0,0,0,0.18)', borderRadius: 8, fontSize: 13, cursor: 'pointer'
        }}>Skip</button>
      </div>
    </div>
  );
}
