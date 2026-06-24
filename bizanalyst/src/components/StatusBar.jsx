import React from 'react';

export default function StatusBar({ message, error }) {
  if (!message && !error) return null;
  if (error) return (
    <div className="fade-up" style={{
      background: '#FCEAEA', border: '0.5px solid #f7c1c1',
      borderRadius: 10, padding: '12px 16px',
      fontSize: 13, color: '#8B2020', marginBottom: 16,
      display: 'flex', alignItems: 'center', gap: 10
    }}>
      <span style={{ fontSize: 16 }}>⚠</span> {error}
    </div>
  );
  return (
    <div className="fade-up" style={{
      display: 'flex', alignItems: 'center', gap: 12,
      background: 'linear-gradient(135deg, #EEF2FF, #E8EFFE)',
      border: '0.5px solid rgba(27,58,107,0.2)',
      borderRadius: 10, padding: '13px 18px',
      fontSize: 13, color: '#0F2445', marginBottom: 16,
      boxShadow: '0 2px 8px rgba(15,36,69,0.08)'
    }}>
      <span style={{
        width: 18, height: 18, flexShrink: 0,
        border: '2.5px solid rgba(27,58,107,0.2)',
        borderTopColor: '#0F2445', borderRadius: '50%',
        display: 'inline-block', animation: 'spin 0.8s linear infinite'
      }} />
      <span style={{ fontWeight: 500 }}>{message}</span>
    </div>
  );
}
