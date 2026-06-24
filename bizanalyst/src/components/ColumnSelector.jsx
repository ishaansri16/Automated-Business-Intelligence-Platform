import React, { useState } from 'react';

export default function ColumnSelector({ headers, data, aiSuggestion, onConfirm, onSkip }) {
  const [selected, setSelected] = useState(
    aiSuggestion?.keyColumns || []
  );
  const [primaryCol, setPrimaryCol] = useState(
    aiSuggestion?.primaryColumn || ''
  );

  // Separate numeric vs categorical for display
  const numericHeaders = headers.filter(h => {
    const sample = data.slice(0, 20).map(r => parseFloat(r[h])).filter(v => !isNaN(v));
    return sample.length > 10;
  });

  function toggleColumn(col) {
    if (col === primaryCol) return; // can't deselect primary
    setSelected(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  }

  function setPrimary(col) {
    setPrimaryCol(col);
    if (!selected.includes(col)) setSelected(prev => [col, ...prev]);
  }

  function handleConfirm() {
    const finalCols = primaryCol
      ? [primaryCol, ...selected.filter(c => c !== primaryCol)]
      : selected;
    onConfirm(finalCols);
  }

  const domain = aiSuggestion?.businessDomain || 'Business Data';
  const reasoning = aiSuggestion?.reasoning || '';

  return (
    <div style={{
      background: '#fff', border: '0.5px solid rgba(0,0,0,0.1)',
      borderRadius: 14, overflow: 'hidden', marginBottom: 20,
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    }}>
      {/* Header */}
      <div style={{ background: '#1B3A6B', padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: 'rgba(255,255,255,0.15)',
            borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 18
          }}>🎯</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>
              Smart Column Detection
            </div>
            <div style={{ color: '#8AAAC8', fontSize: 11 }}>
              AI detected: <strong style={{ color: '#B0D4FF' }}>{domain}</strong>
            </div>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div style={{ color: '#8AAAC8', fontSize: 11 }}>
              {selected.length} columns selected
            </div>
          </div>
        </div>
      </div>

      {/* AI Reasoning */}
      {reasoning && (
        <div style={{
          background: '#EEF2FF', borderBottom: '0.5px solid rgba(27,58,107,0.15)',
          padding: '10px 1.25rem', fontSize: 12, color: '#1B3A6B',
          display: 'flex', alignItems: 'flex-start', gap: 8
        }}>
          <span>🤖</span>
          <span><strong>AI says:</strong> {reasoning}</span>
        </div>
      )}

      <div style={{ padding: '1.25rem' }}>
        {/* Primary column selector */}
        <div style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 12, fontWeight: 600, color: '#1B3A6B',
            marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6
          }}>
            <span style={{
              background: '#1B3A6B', color: '#fff',
              borderRadius: 4, padding: '2px 7px', fontSize: 10
            }}>PRIMARY</span>
            Main metric for trend & forecast charts
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {numericHeaders.map(col => (
              <button
                key={col}
                onClick={() => setPrimary(col)}
                style={{
                  padding: '5px 12px', borderRadius: 20, fontSize: 12,
                  cursor: 'pointer', fontWeight: col === primaryCol ? 600 : 400,
                  background: col === primaryCol ? '#1B3A6B' : '#f0f0ee',
                  color: col === primaryCol ? '#fff' : '#444',
                  border: col === primaryCol ? '2px solid #1B3A6B' : '1px solid #ddd',
                  transition: 'all 0.15s'
                }}
              >
                {col === primaryCol && '★ '}{col}
              </button>
            ))}
          </div>
        </div>

        {/* All numeric columns to select */}
        <div style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 12, fontWeight: 600, color: '#444',
            marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6
          }}>
            <span style={{
              background: '#0F6E56', color: '#fff',
              borderRadius: 4, padding: '2px 7px', fontSize: 10
            }}>SELECT</span>
            Additional columns to include in analysis
            <span style={{ color: '#aaa', fontWeight: 400 }}>(click to toggle)</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {numericHeaders.map(col => {
              const isSelected = selected.includes(col);
              const isPrimary = col === primaryCol;
              return (
                <button
                  key={col}
                  onClick={() => toggleColumn(col)}
                  style={{
                    padding: '5px 12px', borderRadius: 20, fontSize: 12,
                    cursor: isPrimary ? 'default' : 'pointer',
                    background: isPrimary ? '#1B3A6B' : isSelected ? '#E1F5EE' : '#f6f5f2',
                    color: isPrimary ? '#fff' : isSelected ? '#0F6E56' : '#888',
                    border: isPrimary ? '2px solid #1B3A6B' : isSelected ? '1.5px solid #0F6E56' : '1px solid #ddd',
                    fontWeight: isSelected ? 500 : 400,
                    transition: 'all 0.15s'
                  }}
                >
                  {isPrimary ? '★ ' : isSelected ? '✓ ' : ''}{col}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected summary */}
        {selected.length > 0 && (
          <div style={{
            background: '#f6f9ff', borderRadius: 8, padding: '10px 12px',
            marginBottom: 16, fontSize: 12, color: '#1B3A6B'
          }}>
            <strong>Selected for report:</strong>{' '}
            {[primaryCol, ...selected.filter(c => c !== primaryCol)].join(' → ')}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handleConfirm}
            disabled={selected.length === 0}
            style={{
              flex: 1, padding: '11px', fontSize: 14, fontWeight: 600,
              background: selected.length === 0 ? '#aaa' : '#1B3A6B',
              color: '#fff', border: 'none', borderRadius: 8,
              cursor: selected.length === 0 ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 11 12 14 22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            Confirm & Continue ({selected.length} columns)
          </button>
          <button
            onClick={onSkip}
            style={{
              padding: '11px 18px', background: 'none', color: '#888',
              border: '0.5px solid rgba(0,0,0,0.18)', borderRadius: 8,
              fontSize: 13, cursor: 'pointer'
            }}
          >
            Use AI defaults
          </button>
        </div>
      </div>
    </div>
  );
}
