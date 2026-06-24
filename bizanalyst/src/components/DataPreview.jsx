import React from 'react';

export default function DataPreview({ headers, data, fileName, onReset, onGenerate, loading }) {
  const previewCols = headers.slice(0, 10);
  const extraCols   = headers.length - previewCols.length;

  const numericCount = headers.filter(h =>
    data.slice(0, 10).some(r => !isNaN(parseFloat(r[h])) && r[h] !== '')
  ).length;

  return (
    <div className="fade-up">
      {/* File info card */}
      <div style={{
        background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
        borderRadius: 16, padding: '1.25rem 1.5rem',
        display: 'flex', alignItems: 'center', gap: 14,
        marginBottom: 16, boxShadow: '0 8px 24px rgba(15,36,69,0.2)'
      }}>
        <div style={{
          width: 48, height: 48, background: 'rgba(201,168,76,0.2)',
          borderRadius: 12, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 22, flexShrink: 0,
          border: '1px solid rgba(201,168,76,0.3)'
        }}>📗</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#fff' }}>{fileName}</div>
          <div style={{ fontSize: 12, color: '#8AAAC8', marginTop: 3, display: 'flex', gap: 14 }}>
            <span>📋 {data.length.toLocaleString()} rows</span>
            <span>📊 {headers.length} columns</span>
            <span>🔢 {numericCount} numeric</span>
            <span>🔤 {headers.length - numericCount} categorical</span>
          </div>
        </div>
        <button onClick={onReset} style={{
          background: 'rgba(255,255,255,0.1)', border: '0.5px solid rgba(255,255,255,0.2)',
          borderRadius: 8, padding: '6px 14px', fontSize: 12,
          color: '#fff', cursor: 'pointer'
        }}>Change file</button>
      </div>

      {/* Preview table */}
      <div style={{
        background: '#fff', borderRadius: 14,
        border: '0.5px solid rgba(15,36,69,0.1)',
        overflow: 'hidden', marginBottom: 16,
        boxShadow: '0 2px 12px rgba(15,36,69,0.06)'
      }}>
        <div style={{
          padding: '12px 16px', borderBottom: '0.5px solid rgba(15,36,69,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#0F2445' }}>Data Preview</span>
          <span style={{ fontSize: 11, color: '#8896A8' }}>Showing first 8 rows · {previewCols.length} of {headers.length} columns</span>
        </div>
        <div style={{ overflowX: 'auto', maxHeight: 240, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                {previewCols.map(h => (
                  <th key={h} style={{
                    background: '#0F2445', color: '#fff',
                    padding: '8px 12px', textAlign: 'left',
                    whiteSpace: 'nowrap', fontWeight: 500,
                    position: 'sticky', top: 0, fontSize: 11
                  }}>{h}</th>
                ))}
                {extraCols > 0 && (
                  <th style={{
                    background: '#152e57', color: '#8AAAC8',
                    padding: '8px 12px', whiteSpace: 'nowrap',
                    position: 'sticky', top: 0, fontSize: 11
                  }}>+{extraCols} more</th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 8).map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#F8FAFD' }}>
                  {previewCols.map(h => (
                    <td key={h} style={{
                      padding: '6px 12px',
                      borderBottom: '0.5px solid rgba(15,36,69,0.05)',
                      whiteSpace: 'nowrap', color: '#2D3748'
                    }}>
                      {String(row[h]).slice(0, 24)}{String(row[h]).length > 24 ? '…' : ''}
                    </td>
                  ))}
                  {extraCols > 0 && (
                    <td style={{ padding: '6px 12px', color: '#BBC4CF', background: i % 2 === 0 ? '#fff' : '#F8FAFD' }}>…</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action */}
      <button
        onClick={onGenerate}
        disabled={loading}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          padding: '13px 28px',
          background: loading
            ? 'linear-gradient(135deg, #7a90b0, #9aadcc)'
            : 'linear-gradient(135deg, #0F2445, #1B3A6B)',
          color: '#fff', border: 'none', borderRadius: 12,
          fontSize: 14, fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: loading ? 'none' : '0 4px 16px rgba(15,36,69,0.28)',
          transition: 'all 0.15s'
        }}
      >
        {loading ? (
          <>
            <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
            Detecting key columns...
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            Analyse & Detect Columns
          </>
        )}
      </button>
    </div>
  );
}
