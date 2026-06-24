import React, { useState, useEffect } from 'react';

const STORAGE_KEY = 'bizanalyst_groq_key';

export default function ApiKeyModal({ onSave }) {
  const [key, setKey]   = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const k = localStorage.getItem(STORAGE_KEY);
    if (k) { onSave(k); setSaved(true); }
  }, []);

  function handleSave() {
    if (!key || key.trim().length < 10) {
      setError('Please enter a valid Groq API key.');
      return;
    }
    localStorage.setItem(STORAGE_KEY, key.trim());
    onSave(key.trim());
    setShow(false);
    setSaved(true);
    setError('');
  }

  return (
    <>
      <button onClick={() => setShow(true)} style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: saved ? 'rgba(10,92,71,0.12)' : 'rgba(15,36,69,0.08)',
        border: `0.5px solid ${saved ? 'rgba(10,92,71,0.3)' : 'rgba(15,36,69,0.2)'}`,
        borderRadius: 8, padding: '6px 13px',
        fontSize: 12, fontWeight: 500,
        color: saved ? '#0A5C47' : '#0F2445',
        cursor: 'pointer', transition: 'all 0.15s'
      }}>
        {saved ? '✅' : '🔑'} {saved ? 'Key saved' : 'Add API Key'}
      </button>

      {show && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(15,36,69,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(4px)'
        }}>
          <div className="fade-up" style={{
            background: '#fff', borderRadius: 20, padding: '2rem',
            width: 480, boxShadow: '0 24px 60px rgba(15,36,69,0.2)',
            border: '0.5px solid rgba(15,36,69,0.08)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
              }}>🔑</div>
              <div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 700, color: '#0F2445' }}>
                  Groq API Key
                </div>
                <div style={{ fontSize: 12, color: '#0A5C47', fontWeight: 500 }}>
                  ✅ 100% Free — no credit card needed
                </div>
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #EEF2FF, #E8F4FF)',
              borderRadius: 12, padding: '1rem', marginBottom: 16,
              border: '0.5px solid rgba(27,58,107,0.12)'
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#0F2445', marginBottom: 8 }}>
                How to get your free key:
              </div>
              {[
                ['1', 'Go to', 'https://console.groq.com', 'console.groq.com'],
                ['2', 'Sign up with any email (free)', '', ''],
                ['3', 'Click "API Keys" → "Create API Key"', '', ''],
                ['4', 'Copy and paste the key below', '', ''],
              ].map(([n, t, url, label]) => (
                <div key={n} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'flex-start' }}>
                  <span style={{
                    width: 18, height: 18, background: '#0F2445', color: '#fff',
                    borderRadius: '50%', fontSize: 10, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>{n}</span>
                  <span style={{ fontSize: 12, color: '#2D3748' }}>
                    {t} {url && <a href={url} target="_blank" rel="noreferrer" style={{ color: '#1B3A6B', fontWeight: 600 }}>{label}</a>}
                  </span>
                </div>
              ))}
            </div>

            <input
              type="password"
              value={key}
              onChange={e => { setKey(e.target.value); setError(''); }}
              placeholder="gsk_..."
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              style={{
                width: '100%', padding: '11px 14px', borderRadius: 10,
                border: `1.5px solid ${error ? '#f7c1c1' : 'rgba(15,36,69,0.15)'}`,
                fontSize: 13, marginBottom: 6, fontFamily: 'monospace',
                outline: 'none', background: '#FAFBFD',
                transition: 'border-color 0.15s'
              }}
            />
            {error && <div style={{ fontSize: 12, color: '#8B2020', marginBottom: 8 }}>{error}</div>}
            <div style={{ fontSize: 11, color: '#BBC4CF', marginBottom: 16 }}>
              🔒 Stored only in your browser. Never sent anywhere except Groq's API.
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={handleSave} style={{
                flex: 1, padding: '11px',
                background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
                color: '#fff', border: 'none', borderRadius: 10,
                fontSize: 14, fontWeight: 600, cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(15,36,69,0.25)'
              }}>Save & Continue</button>
              <button onClick={() => { setShow(false); setError(''); }} style={{
                padding: '11px 18px', background: 'none', color: '#8896A8',
                border: '0.5px solid rgba(15,36,69,0.15)', borderRadius: 10,
                fontSize: 13, cursor: 'pointer'
              }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
