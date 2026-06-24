import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';

export default function UploadZone({ onFileLoaded }) {
  const inputRef  = useRef();
  const [drag, setDrag]     = useState(false);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  function processFile(file) {
    setError('');
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      setError('Please upload an .xlsx, .xls, or .csv file.');
      return;
    }
    setLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb   = XLSX.read(e.target.result, { type: 'binary' });
        const ws   = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!data.length) { setError('File appears to be empty.'); setLoading(false); return; }
        const headers = Object.keys(data[0]);
        onFileLoaded({ data, headers, fileName: file.name });
      } catch {
        setError('Could not read the file. Please check it is a valid Excel or CSV file.');
      }
      setLoading(false);
    };
    reader.readAsBinaryString(file);
  }

  function handleBrowseClick(e) {
    e.stopPropagation();
    inputRef.current.click();
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>

      {/* Hero headline */}
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: '2.5rem', maxWidth: 620 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
          borderRadius: 40, padding: '6px 18px', marginBottom: 20
        }}>
          <span style={{ fontSize: 14 }}>📊</span>
          <span style={{ color: '#C9A84C', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em' }}>
            DALMIA BHARAT — BIZANALYST AI
          </span>
        </div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 'clamp(28px, 5vw, 46px)',
          fontWeight: 700, color: '#0F2445',
          lineHeight: 1.15, marginBottom: 14
        }}>
          Transform Data into<br />
          <span style={{ background: 'linear-gradient(135deg, #C9A84C, #B8860B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Executive Insights
          </span>
        </h1>
        <p style={{ fontSize: 15, color: '#4A5568', lineHeight: 1.7, maxWidth: 480, margin: '0 auto' }}>
          Upload any Excel file — sales, production, finance, logistics.
          Get a professional analyst report with forecasts, SWOT analysis,
          and a PowerPoint presentation in under 30 seconds.
        </p>
      </div>

      {/* Upload card */}
      <div className="fade-up" style={{
        width: '100%', maxWidth: 560,
        border: drag ? '2px dashed #1B3A6B' : '2px dashed rgba(15,36,69,0.18)',
        borderRadius: 20, padding: '2.5rem 2rem', textAlign: 'center',
        cursor: 'pointer', transition: 'all 0.2s',
        boxShadow: drag ? '0 0 0 4px rgba(27,58,107,0.08)' : '0 4px 24px rgba(15,36,69,0.08)',
        background: drag ? '#F0F5FF' : '#fff'
      }}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); processFile(e.dataTransfer.files[0]); }}
        onClick={() => inputRef.current.click()}
      >
        {/* Hidden real file input */}
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={e => processFile(e.target.files[0])}
        />

        {/* Upload icon */}
        <div style={{
          width: 72, height: 72, margin: '0 auto 1.25rem',
          background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
          borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(15,36,69,0.25)'
        }}>
          {loading ? (
            <div style={{ width: 28, height: 28, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          )}
        </div>

        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: '#0F2445', marginBottom: 6 }}>
          {loading ? 'Reading your file...' : 'Drop your Excel file here'}
        </div>
        <p style={{ fontSize: 13, color: '#8896A8', marginBottom: 20 }}>
          Supports .xlsx, .xls, .csv — any number of rows and columns
        </p>

        {/* Browse button — stops propagation then triggers input */}
        <button onClick={handleBrowseClick} style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
          color: '#fff', border: 'none', borderRadius: 10,
          padding: '11px 28px', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', boxShadow: '0 4px 14px rgba(15,36,69,0.3)',
          transition: 'transform 0.1s, box-shadow 0.1s'
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(15,36,69,0.38)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 14px rgba(15,36,69,0.3)'; }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          Browse files
        </button>

        <p style={{ fontSize: 11, color: '#BBC4CF', marginTop: 14 }}>Max recommended: 50,000 rows</p>
      </div>

      {error && (
        <div className="fade-up" style={{
          marginTop: 14, background: '#FCEAEA',
          border: '0.5px solid #f7c1c1', borderRadius: 10,
          padding: '10px 16px', fontSize: 13, color: '#8B2020',
          maxWidth: 560, width: '100%'
        }}>⚠ {error}</div>
      )}

      {/* Feature pills */}
      <div className="fade-up" style={{ display: 'flex', gap: 10, marginTop: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[
          { icon: '🤖', text: 'AI-Powered Analysis' },
          { icon: '📈', text: 'Forecast Algorithms' },
          { icon: '🎯', text: 'SWOT + KPIs' },
          { icon: '📑', text: 'PowerPoint Export' },
        ].map((f, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: '#fff', border: '0.5px solid rgba(15,36,69,0.12)',
            borderRadius: 30, padding: '6px 14px',
            fontSize: 12, color: '#4A5568', fontWeight: 500,
            boxShadow: '0 1px 4px rgba(15,36,69,0.06)'
          }}>
            <span>{f.icon}</span>{f.text}
          </div>
        ))}
      </div>
    </div>
  );
}