import React from 'react';
import KPISection from './KPISection';
import ChartsSection from './ChartsSection';
import SWOTSection from './SWOTSection';
import RecommendationsSection from './RecommendationsSection';
import MetricsModal from './MetricsModal';
import { exportToPowerPoint } from '../utils/pptExport';

export default function ReportPage({ ai, headers, data, fileName, confirmedColumns, onReset }) {
  const [exporting, setExporting] = React.useState(false);

  async function handleExportPPT() {
    setExporting(true);
    try {
      await exportToPowerPoint(ai, data, fileName);
    } catch (e) {
      alert('PPT export failed: ' + e.message);
    }
    setExporting(false);
  }

  return (
    <div>
      {/* Report header */}
      <div style={{
        background: '#1B3A6B', color: '#fff',
        borderRadius: '12px 12px 0 0', padding: '1.75rem 2rem'
      }}>
        <div style={{ fontSize: 11, letterSpacing: '0.1em', color: '#8AAAC8', marginBottom: 6, fontWeight: 600 }}>
          BUSINESS INTELLIGENCE REPORT
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>{ai.reportTitle}</h2>
        <p style={{ fontSize: 13, color: '#B0C4E0' }}>
          {ai.businessContext} &nbsp;·&nbsp; {data.length.toLocaleString()} records
          &nbsp;·&nbsp; {confirmedColumns?.length || 0} metrics analysed
          &nbsp;·&nbsp; {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Report body */}
      <div style={{
        background: '#fff',
        border: '0.5px solid rgba(0,0,0,0.1)',
        borderTop: 'none',
        borderRadius: '0 0 12px 12px',
        padding: '2rem'
      }}>
        {/* Exec summary */}
        <div style={{
          background: '#EEF2FF', borderLeft: '3px solid #1B3A6B',
          borderRadius: '0 8px 8px 0', padding: '1rem 1.25rem',
          fontSize: 13, lineHeight: 1.7, color: '#1B3A6B', marginBottom: '2rem'
        }}>
          <strong style={{ display: 'block', marginBottom: 4, fontSize: 11, letterSpacing: '0.06em' }}>EXECUTIVE SUMMARY</strong>
          {ai.execSummary}
        </div>

        {/* KPIs */}
        <KPISection kpis={ai.kpis} />

        {/* Charts */}
        <div style={{
          fontSize: 14, fontWeight: 500, marginBottom: 12, paddingBottom: 8,
          borderBottom: '0.5px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 8
        }}>
          <span>📊</span> Data Analysis & Visualisation
        </div>
        <ChartsSection
          headers={headers}
          data={data}
          primaryMetricLabel={ai.primaryMetricLabel}
          confirmedColumns={confirmedColumns}
        />

        {/* SWOT */}
        <SWOTSection swot={ai.swot} />

        {/* Recommendations */}
        <RecommendationsSection recommendations={ai.recommendations} riskFlags={ai.riskFlags} />

        {/* Export */}
        <div style={{
          display: 'flex', gap: 10, flexWrap: 'wrap',
          paddingTop: '1.5rem', borderTop: '0.5px solid rgba(0,0,0,0.08)',
          marginTop: '1rem'
        }} className="no-print">

          {/* ADD THIS LINE HERE */}
          <MetricsModal confirmedColumns={confirmedColumns} headers={headers} data={data} />

          <button onClick={handleExportPPT} disabled={exporting} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', background: exporting ? '#6aaa8f' : '#0F6E56',
            color: '#fff', border: 'none', borderRadius: 8,
            fontSize: 13, fontWeight: 500, cursor: exporting ? 'not-allowed' : 'pointer'
          }}>
            {exporting ? (
              <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} /> Exporting...</>
            ) : (
              <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Export as PowerPoint</>
            )}
          </button>
          <button onClick={() => window.print()} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', background: 'none',
            color: '#1a1a1a', border: '0.5px solid rgba(0,0,0,0.2)', borderRadius: 8,
            fontSize: 13, cursor: 'pointer'
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            Print / Save PDF
          </button>
          <button onClick={onReset} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', background: 'none',
            color: '#888', border: '0.5px solid rgba(0,0,0,0.15)', borderRadius: 8,
            fontSize: 13, cursor: 'pointer'
          }}>↩ Analyse another file</button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
