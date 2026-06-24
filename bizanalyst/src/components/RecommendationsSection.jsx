import React from 'react';

const PRI = {
  high:   { bg: '#FCEAEA', tc: '#7B1530', bc: '#C62828', bar: '#C62828', label: 'HIGH' },
  medium: { bg: '#FFF8E1', tc: '#5D3A00', bc: '#F9A825', bar: '#F9A825', label: 'MEDIUM' },
  low:    { bg: '#E3F2FD', tc: '#0D2B6E', bc: '#1565C0', bar: '#1565C0', label: 'LOW' }
};

export default function RecommendationsSection({ recommendations = [], riskFlags = [] }) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* Recommendations */}
      <div style={{
        fontSize: 14, fontWeight: 600, color: '#0F2445',
        marginBottom: 14, paddingBottom: 10,
        borderBottom: '0.5px solid rgba(15,36,69,0.08)',
        display: 'flex', alignItems: 'center', gap: 8
      }}>
        <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#0A5C47,#0F6E56)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>✅</div>
        Strategic Recommendations
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
        {recommendations.slice(0, 4).map((r, i) => {
          const p = PRI[r.priority] || PRI.low;
          return (
            <div key={i} style={{
              background: '#fff', borderRadius: 12,
              border: '0.5px solid rgba(15,36,69,0.1)',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(15,36,69,0.05)',
              transition: 'box-shadow 0.15s'
            }}>
              <div style={{ height: 4, background: `linear-gradient(90deg, ${p.bar}, ${p.bar}66)` }} />
              <div style={{ padding: '1rem' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  background: p.bg, borderRadius: 5, padding: '3px 8px',
                  marginBottom: 8
                }}>
                  <span style={{ fontSize: 9, fontWeight: 800, color: p.bc, letterSpacing: '0.08em' }}>
                    {p.label} PRIORITY
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#0F2445', marginBottom: 7, lineHeight: 1.35 }}>
                  {r.title}
                </div>
                <div style={{ fontSize: 12, color: '#4A5568', lineHeight: 1.6, marginBottom: r.expectedImpact ? 10 : 0 }}>
                  {r.detail}
                </div>
                {r.expectedImpact && (
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    fontSize: 11, color: '#0A5C47',
                    background: '#E6F5F0', borderRadius: 6,
                    padding: '4px 10px', fontWeight: 500
                  }}>
                    📈 {r.expectedImpact}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Risk Flags */}
      {riskFlags && riskFlags.length > 0 && (
        <>
          <div style={{
            fontSize: 14, fontWeight: 600, color: '#0F2445',
            marginBottom: 12, paddingBottom: 10,
            borderBottom: '0.5px solid rgba(15,36,69,0.08)',
            display: 'flex', alignItems: 'center', gap: 8
          }}>
            <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#8B2020,#C62828)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🚩</div>
            Risk Flags
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {riskFlags.map((r, i) => {
              const p = PRI[r.severity] || PRI.low;
              return (
                <div key={i} style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  background: p.bg, borderRadius: 10,
                  padding: '12px 14px',
                  border: `0.5px solid ${p.bar}44`
                }}>
                  <div style={{
                    background: p.bc, color: '#fff',
                    fontSize: 9, fontWeight: 800,
                    padding: '3px 8px', borderRadius: 5,
                    flexShrink: 0, letterSpacing: '0.06em', marginTop: 1
                  }}>{r.severity.toUpperCase()}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: p.tc, marginBottom: 3 }}>{r.flag}</div>
                    <div style={{ fontSize: 12, color: p.tc, opacity: 0.8, lineHeight: 1.5 }}>{r.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
