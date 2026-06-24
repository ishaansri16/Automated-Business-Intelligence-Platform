import React from 'react';

const trendColor = t => t === 'up' ? '#0A5C47' : t === 'down' ? '#8B2020' : '#4A5568';
const trendBg    = t => t === 'up' ? '#E6F5F0' : t === 'down' ? '#FCEAEA' : '#F4F6FB';
const trendIcon  = t => t === 'up' ? '▲' : t === 'down' ? '▼' : '●';

export default function KPISection({ kpis = [] }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
      gap: 12, marginBottom: '2rem'
    }}>
      {kpis.slice(0, 6).map((k, i) => (
        <div key={i} style={{
          background: '#fff',
          border: '0.5px solid rgba(15,36,69,0.1)',
          borderRadius: 14, overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(15,36,69,0.06)',
          transition: 'transform 0.15s, box-shadow 0.15s',
          cursor: 'default'
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(15,36,69,0.12)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,36,69,0.06)'; }}
        >
          <div style={{ height: 4, background: `linear-gradient(90deg, ${trendColor(k.trend)}, ${trendColor(k.trend)}88)` }} />
          <div style={{ padding: '1rem' }}>
            <div style={{ fontSize: 11, color: '#8896A8', fontWeight: 500, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {k.label}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#0F2445', marginBottom: 6, fontFamily: "'Playfair Display', serif" }}>
              {k.value}
            </div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: trendBg(k.trend), borderRadius: 20,
              padding: '3px 9px', marginBottom: k.insight ? 8 : 0
            }}>
              <span style={{ fontSize: 10, color: trendColor(k.trend) }}>{trendIcon(k.trend)}</span>
              <span style={{ fontSize: 11, color: trendColor(k.trend), fontWeight: 500 }}>{k.delta}</span>
            </div>
            {k.insight && (
              <div style={{ fontSize: 11, color: '#8896A8', lineHeight: 1.45, marginTop: 4 }}>{k.insight}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
