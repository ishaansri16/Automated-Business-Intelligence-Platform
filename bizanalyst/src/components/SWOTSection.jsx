import React from 'react';

const CELLS = [
  { key: 'strengths',     label: 'Strengths',     icon: '💪', bg: '#EAF5E9', tc: '#1B5E20', bc: '#2E7D32', accent: '#2E7D32' },
  { key: 'weaknesses',    label: 'Weaknesses',    icon: '⚡', bg: '#FFF8E1', tc: '#5D3A00', bc: '#F9A825', accent: '#F9A825' },
  { key: 'opportunities', label: 'Opportunities', icon: '🚀', bg: '#E3F2FD', tc: '#0D2B6E', bc: '#1565C0', accent: '#1565C0' },
  { key: 'threats',       label: 'Threats',       icon: '🛡️', bg: '#FCE4EC', tc: '#7B1530', bc: '#C62828', accent: '#C62828' },
];

export default function SWOTSection({ swot = {} }) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <div style={{
        fontSize: 14, fontWeight: 600, color: '#0F2445',
        marginBottom: 14, paddingBottom: 10,
        borderBottom: '0.5px solid rgba(15,36,69,0.08)',
        display: 'flex', alignItems: 'center', gap: 8
      }}>
        <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#0F2445,#1B3A6B)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🔲</div>
        SWOT Analysis
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        gap: 10, borderRadius: 14
      }}>
        {CELLS.map(c => (
          <div key={c.key} style={{
            background: c.bg, borderRadius: 12,
            padding: '1.1rem 1.25rem',
            border: `0.5px solid ${c.accent}33`
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 7,
              marginBottom: 12
            }}>
              <div style={{
                width: 30, height: 30, background: c.bc,
                borderRadius: 8, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 14
              }}>{c.icon}</div>
              <span style={{ fontSize: 12, fontWeight: 700, color: c.bc, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {c.label}
              </span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {(swot[c.key] || []).map((item, i) => (
                <li key={i} style={{
                  fontSize: 12.5, color: c.tc,
                  display: 'flex', gap: 8, alignItems: 'flex-start',
                  paddingBottom: 7,
                  borderBottom: i < (swot[c.key].length - 1) ? `0.5px solid ${c.accent}22` : 'none'
                }}>
                  <span style={{
                    width: 5, height: 5, background: c.bc,
                    borderRadius: '50%', flexShrink: 0, marginTop: 5
                  }}></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
