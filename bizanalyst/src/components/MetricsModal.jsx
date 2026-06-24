import React, { useState } from 'react';
import { columnStats, pearsonCorrelation, getColumnValues } from '../utils/analytics';

const NAVY  = '#0F2445';
const NAVY2 = '#1B3A6B';
const GREEN = '#0A5C47';
const RED   = '#8B2020';
const AMBER = '#B85C00';
const GOLD  = '#C9A84C';

const fmt = v => {
  if (v === null || v === undefined || isNaN(v)) return '—';
  const abs = Math.abs(v);
  if (abs >= 1e7) return '₹' + (v / 1e7).toFixed(2) + 'Cr';
  if (abs >= 1e5) return '₹' + (v / 1e5).toFixed(2) + 'L';
  if (abs >= 1e3) return (v / 1e3).toFixed(1) + 'K';
  return Number(v.toFixed(2)).toLocaleString();
};

const pct = v => {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
};

function MiniSparkline({ values, color }) {
  if (!values || values.length < 2) return null;
  const sample = values.filter((_, i) => i % Math.ceil(values.length / 20) === 0).slice(0, 20);
  const min = Math.min(...sample);
  const max = Math.max(...sample);
  const range = max - min || 1;
  const w = 80, h = 28;
  const points = sample.map((v, i) => {
    const x = (i / (sample.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getHealth(stats) {
  if (!stats) return { score: 0, label: 'No Data', color: '#aaa' };
  let score = 0;
  score += stats.cv < 15 ? 3 : stats.cv < 30 ? 2 : 1;
  score += stats.growthRate > 10 ? 3 : stats.growthRate > 0 ? 2 : 1;
  score += stats.n > 100 ? 2 : 1;
  const pctScore = Math.round((score / 8) * 100);
  return {
    score: pctScore,
    label: pctScore >= 75 ? 'Strong' : pctScore >= 50 ? 'Moderate' : 'Weak',
    color: pctScore >= 75 ? GREEN : pctScore >= 50 ? AMBER : RED
  };
}

export default function MetricsModal({ confirmedColumns, headers, data }) {
  const [open, setOpen]           = useState(false);
  const [activeCol, setActiveCol] = useState(null);

  const colStats = confirmedColumns.map(col => {
    const stats  = columnStats(data, col);
    const values = getColumnValues(data, col);
    const health = getHealth(stats);
    return { col, stats, values, health };
  });

  const correlations = {};
  confirmedColumns.forEach((c1, i) => {
    confirmedColumns.slice(i + 1).forEach(c2 => {
      const r = pearsonCorrelation(
        getColumnValues(data, c1),
        getColumnValues(data, c2)
      );
      correlations[`${c1}||${c2}`] = +r.toFixed(3);
    });
  });

  const active = activeCol ? colStats.find(c => c.col === activeCol) : null;

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          background: '#fff',
          border: '0.5px solid rgba(15,36,69,0.2)',
          borderRadius: 8, padding: '8px 16px',
          fontSize: 13, fontWeight: 500, color: NAVY2,
          cursor: 'pointer',
          boxShadow: '0 1px 4px rgba(15,36,69,0.08)',
          transition: 'all 0.15s'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = '#EEF2FF';
          e.currentTarget.style.borderColor = NAVY2;
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = '#fff';
          e.currentTarget.style.borderColor = 'rgba(15,36,69,0.2)';
        }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={NAVY2} strokeWidth="2">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
        View {confirmedColumns.length} Metrics Analysed
      </button>

      {/* Modal Overlay */}
      {open && (
        <div
          onClick={() => { setOpen(false); setActiveCol(null); }}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(15,36,69,0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)', padding: '1rem'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#F4F6FB', borderRadius: 18,
              width: '100%', maxWidth: 920, maxHeight: '90vh',
              overflow: 'hidden', display: 'flex', flexDirection: 'column',
              boxShadow: '0 24px 60px rgba(15,36,69,0.25)'
            }}
          >
            {/* Modal Header */}
            <div style={{
              background: `linear-gradient(135deg, ${NAVY}, ${NAVY2})`,
              padding: '1.25rem 1.5rem',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexShrink: 0
            }}>
              <div>
                <div style={{ color: GOLD, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', marginBottom: 3 }}>
                  METRICS DASHBOARD
                </div>
                <div style={{ color: '#fff', fontSize: 17, fontWeight: 600 }}>
                  {confirmedColumns.length} Columns Selected for Analysis
                </div>
                <div style={{ color: '#8AAAC8', fontSize: 12, marginTop: 2 }}>
                  Click any card to see full statistics · Click again to collapse
                </div>
              </div>
              <button
                onClick={() => { setOpen(false); setActiveCol(null); }}
                style={{
                  background: 'rgba(255,255,255,0.12)', border: 'none',
                  borderRadius: 8, color: '#fff', cursor: 'pointer',
                  padding: '8px 16px', fontSize: 13, fontWeight: 600
                }}
              >✕ Close</button>
            </div>

            {/* Modal Body */}
            <div style={{ overflowY: 'auto', padding: '1.25rem', flex: 1 }}>

              {/* Summary Strip */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: 10, marginBottom: 16
              }}>
                {[
                  { label: 'Total Metrics',   value: confirmedColumns.length,                                                   color: NAVY2 },
                  { label: 'Strong Health',   value: colStats.filter(c => c.health.score >= 75).length,                         color: GREEN },
                  { label: 'Moderate Health', value: colStats.filter(c => c.health.score >= 50 && c.health.score < 75).length,  color: AMBER },
                  { label: 'Needs Attention', value: colStats.filter(c => c.health.score < 50).length,                          color: RED   },
                ].map((s, i) => (
                  <div key={i} style={{
                    background: '#fff', borderRadius: 10, padding: '10px 14px',
                    border: `0.5px solid ${s.color}33`,
                    boxShadow: '0 1px 4px rgba(15,36,69,0.06)'
                  }}>
                    <div style={{ fontSize: 9, color: '#8896A8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                      {s.label}
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 700, color: s.color, fontFamily: "'Playfair Display', serif" }}>
                      {s.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Metric Cards Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(255px, 1fr))',
                gap: 12, marginBottom: activeCol ? 16 : 0
              }}>
                {colStats.map(({ col, stats, values, health }, i) => {
                  const isActive = activeCol === col;
                  return (
                    <div
                      key={col}
                      onClick={() => setActiveCol(isActive ? null : col)}
                      style={{
                        background: '#fff', borderRadius: 12, padding: '1rem',
                        border: isActive
                          ? `2px solid ${NAVY2}`
                          : '0.5px solid rgba(15,36,69,0.1)',
                        cursor: 'pointer', position: 'relative',
                        boxShadow: isActive
                          ? `0 4px 20px rgba(15,36,69,0.15)`
                          : '0 1px 4px rgba(15,36,69,0.06)',
                        transition: 'all 0.15s'
                      }}
                    >
                      {/* Primary Badge */}
                      {i === 0 && (
                        <div style={{
                          position: 'absolute', top: 10, right: 10,
                          background: GOLD, color: '#fff',
                          fontSize: 9, fontWeight: 700,
                          padding: '2px 7px', borderRadius: 10,
                          letterSpacing: '0.06em'
                        }}>PRIMARY</div>
                      )}

                      {/* Column name + health bar */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                          background: `linear-gradient(135deg, ${NAVY}, ${NAVY2})`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontSize: 12, fontWeight: 700
                        }}>{i + 1}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 13, fontWeight: 600, color: NAVY,
                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                          }}>{col}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                            <div style={{ width: 50, height: 4, background: '#EEF2F8', borderRadius: 2, overflow: 'hidden' }}>
                              <div style={{
                                width: `${health.score}%`, height: '100%',
                                background: health.color, borderRadius: 2
                              }} />
                            </div>
                            <span style={{ fontSize: 10, color: health.color, fontWeight: 600 }}>
                              {health.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Sparkline */}
                      {values.length > 1 && (
                        <div style={{ marginBottom: 10 }}>
                          <MiniSparkline
                            values={values}
                            color={stats?.growthRate >= 0 ? GREEN : RED}
                          />
                        </div>
                      )}

                      {/* 3 quick stats */}
                      {stats && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                          {[
                            { label: 'Mean',       value: fmt(stats.mean) },
                            { label: 'Growth',     value: pct(stats.growthRate), color: stats.growthRate >= 0 ? GREEN : RED },
                            { label: 'Volatility', value: pct(stats.cv),         color: stats.cv > 30 ? RED : stats.cv > 15 ? AMBER : GREEN },
                          ].map(s => (
                            <div key={s.label} style={{ background: '#F4F6FB', borderRadius: 6, padding: '5px 7px' }}>
                              <div style={{ fontSize: 9, color: '#8896A8', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: s.color || NAVY }}>{s.value}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div style={{ fontSize: 10, color: '#BBC4CF', marginTop: 8, textAlign: 'center' }}>
                        {isActive ? '▲ Click to collapse' : '▼ Click for full details'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Expanded Detail Panel */}
              {active && active.stats && (
                <div style={{
                  background: '#fff', borderRadius: 14,
                  border: `1px solid ${NAVY2}33`, overflow: 'hidden',
                  boxShadow: '0 4px 20px rgba(15,36,69,0.1)'
                }}>
                  {/* Detail header */}
                  <div style={{
                    background: `linear-gradient(135deg, ${NAVY}, ${NAVY2})`,
                    padding: '12px 16px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ color: GOLD, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em' }}>
                        DETAILED STATISTICS
                      </div>
                      <div style={{ color: '#fff', fontSize: 15, fontWeight: 600, marginTop: 2 }}>
                        {active.col}
                      </div>
                    </div>
                    <div style={{
                      background: active.health.color, color: '#fff',
                      fontSize: 11, fontWeight: 700,
                      padding: '4px 12px', borderRadius: 20
                    }}>
                      {active.health.label} — {active.health.score}%
                    </div>
                  </div>

                  <div style={{ padding: '1rem' }}>
                    {/* All 12 statistics */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))',
                      gap: 10, marginBottom: 16
                    }}>
                      {[
                        { label: 'Total Records',    value: active.stats.n?.toLocaleString() },
                        { label: 'Sum / Total',      value: fmt(active.stats.sum) },
                        { label: 'Mean',             value: fmt(active.stats.mean) },
                        { label: 'Median',           value: fmt(active.stats.median) },
                        { label: 'Std Deviation',    value: fmt(active.stats.std) },
                        { label: 'Minimum',          value: fmt(active.stats.min) },
                        { label: 'Maximum',          value: fmt(active.stats.max) },
                        { label: 'Q1 (25th %)',      value: fmt(active.stats.q1) },
                        { label: 'Q3 (75th %)',      value: fmt(active.stats.q3) },
                        { label: 'IQR',              value: fmt(active.stats.q3 - active.stats.q1) },
                        { label: 'Growth Rate',      value: pct(active.stats.growthRate), color: active.stats.growthRate >= 0 ? GREEN : RED },
                        { label: 'Volatility (CV)',  value: pct(active.stats.cv),         color: active.stats.cv > 30 ? RED : active.stats.cv > 15 ? AMBER : GREEN },
                      ].map(s => (
                        <div key={s.label} style={{ background: '#F4F6FB', borderRadius: 8, padding: '9px 11px' }}>
                          <div style={{ fontSize: 9, color: '#8896A8', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 500 }}>
                            {s.label}
                          </div>
                          <div style={{ fontSize: 15, fontWeight: 700, color: s.color || NAVY, fontFamily: "'Playfair Display', serif" }}>
                            {s.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Correlations */}
                    <div style={{
                      fontSize: 12, fontWeight: 600, color: NAVY,
                      marginBottom: 10, paddingBottom: 8,
                      borderBottom: '0.5px solid rgba(15,36,69,0.08)'
                    }}>
                      Correlation with other selected metrics
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                      {confirmedColumns.filter(c => c !== active.col).map(other => {
                        const r = correlations[`${active.col}||${other}`]
                               ?? correlations[`${other}||${active.col}`]
                               ?? null;
                        if (r === null) return null;
                        const absR = Math.abs(r);
                        const strength = absR > 0.7 ? 'Strong' : absR > 0.4 ? 'Moderate' : 'Weak';
                        const cc = absR > 0.7 ? GREEN : absR > 0.4 ? AMBER : '#8896A8';
                        return (
                          <div key={other} style={{
                            background: cc + '15',
                            border: `0.5px solid ${cc}44`,
                            borderRadius: 8, padding: '7px 12px', minWidth: 130
                          }}>
                            <div style={{
                              fontSize: 11, fontWeight: 600, color: NAVY,
                              whiteSpace: 'nowrap', overflow: 'hidden',
                              textOverflow: 'ellipsis', maxWidth: 150, marginBottom: 2
                            }}>{other}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: cc }}>
                                {r > 0 ? '+' : ''}{r}
                              </span>
                              <span style={{ fontSize: 10, color: cc, fontWeight: 500 }}>
                                {strength} {r > 0 ? '↑' : '↓'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Plain English explanation */}
                    <div style={{
                      background: '#EEF2FF',
                      borderLeft: `3px solid ${NAVY2}`,
                      borderRadius: '0 8px 8px 0',
                      padding: '10px 14px'
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: NAVY2, marginBottom: 5, letterSpacing: '0.05em' }}>
                        WHAT THIS MEANS
                      </div>
                      <div style={{ fontSize: 12, color: NAVY, lineHeight: 1.7 }}>
                        {active.col} has a mean of {fmt(active.stats.mean)} across {active.stats.n?.toLocaleString()} records.
                        {active.stats.growthRate >= 0
                          ? ` Growing at ${pct(active.stats.growthRate)} from first to last quarter — positive trend.`
                          : ` Declining at ${pct(active.stats.growthRate)} from first to last quarter — needs attention.`
                        }
                        {active.stats.cv > 30
                          ? ` Volatility is high at ${pct(active.stats.cv)} — this metric is inconsistent and carries business risk.`
                          : active.stats.cv > 15
                          ? ` Volatility is moderate at ${pct(active.stats.cv)} — broadly stable with some variation.`
                          : ` Volatility is low at ${pct(active.stats.cv)} — this metric is consistent and reliable.`
                        }
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}