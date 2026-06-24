import React, { useState, useCallback } from 'react';
import UploadZone from './components/UploadZone';
import DataPreview from './components/DataPreview';
import StatusBar from './components/StatusBar';
import ReportPage from './components/ReportPage';
import ApiKeyModal from './components/ApiKeyModal';
import ChatBot from './components/ChatBot';
import ColumnSelector from './components/ColumnSelector';
import { buildDataSummary, buildColumnMetadata, getNumericColumns } from './utils/analytics';
import { detectKeyColumns, generateAIReport } from './utils/aiService';

const STEPS       = ['upload', 'preview', 'columns', 'chat', 'report'];
const STEP_LABELS = ['Upload', 'Preview', 'Columns', 'Instructions', 'Report'];

export default function App() {
  const [step, setStep]                         = useState('upload');
  const [fileData, setFileData]                 = useState(null);
  const [status, setStatus]                     = useState('');
  const [error, setError]                       = useState('');
  const [report, setReport]                     = useState(null);
  const [apiKey, setApiKey]                     = useState('');
  const [aiSuggestion, setAiSuggestion]         = useState(null);
  const [confirmedColumns, setConfirmedColumns] = useState([]);

  const stepIdx = STEPS.indexOf(step);

  function handleBack() {
    setError(''); setStatus('');
    if (step === 'preview')  { setStep('upload');  setFileData(null); }
    if (step === 'columns')  { setStep('preview'); }
    if (step === 'chat')     { setStep('columns'); }
    if (step === 'report')   { setStep('chat');    }
  }

  function handleStepClick(targetStep) {
    const targetIdx = STEPS.indexOf(targetStep);
    if (targetIdx >= stepIdx) return;
    if (targetStep === 'upload' && fileData) { setStep('preview'); return; }
    setError(''); setStatus('');
    setStep(targetStep);
  }

  const handleFileLoaded = useCallback(({ data, headers, fileName }) => {
    setFileData({ data, headers, fileName });
    setStep('preview');
    setReport(null); setError(''); setAiSuggestion(null); setConfirmedColumns([]);
  }, []);

  async function handlePreviewNext() {
    if (!apiKey) { setError('Please set your Groq API key first — click the 🔑 button top-right.'); return; }
    setError('');
    setStatus('🤖 AI is scanning your columns to detect key business metrics...');
    try {
      const metadata = buildColumnMetadata(fileData.headers, fileData.data);
      const suggestion = await detectKeyColumns(apiKey, metadata, fileData.fileName);
      setAiSuggestion(suggestion);
      if (suggestion?.keyColumns) setConfirmedColumns(suggestion.keyColumns);
      setStatus(''); setStep('columns');
    } catch {
      setStatus('');
      const fallback = getNumericColumns(fileData.headers, fileData.data).slice(0, 6);
      setConfirmedColumns(fallback);
      setAiSuggestion({ keyColumns: fallback, primaryColumn: fallback[0], businessDomain: 'Auto-detected', reasoning: 'Used smart statistical scoring.' });
      setStep('columns');
    }
  }

  function handleColumnsConfirmed(cols) { setConfirmedColumns(cols); setStep('chat'); }

  async function handleInstructionsReady(instructions) {
    setError('');
    setStatus('📊 Computing statistics, correlations and forecasts...');
    try {
      const summary = buildDataSummary(fileData.headers, fileData.data, confirmedColumns);
      summary.fileName = fileData.fileName;
      setStatus('🧠 AI business analyst is building your report...');
      const ai = await generateAIReport(apiKey, summary, fileData.fileName, instructions, confirmedColumns);
      setStatus(''); setReport(ai); setStep('report');
    } catch (err) {
      setStatus(''); setError(err.message || 'Something went wrong. Please try again.');
    }
  }

  function handleReset() {
    setStep('upload'); setFileData(null); setReport(null);
    setError(''); setStatus(''); setAiSuggestion(null); setConfirmedColumns([]);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav style={{
        background: '#fff', borderBottom: '0.5px solid rgba(15,36,69,0.1)',
        padding: '0 2rem', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: 62,
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 1px 8px rgba(15,36,69,0.06)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38,
            background: 'linear-gradient(135deg, #0F2445, #1B3A6B)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 3px 8px rgba(15,36,69,0.25)'
          }}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="white">
              <rect x="2" y="2" width="20" height="6" rx="1.5"/>
              <rect x="2" y="10" width="13" height="6" rx="1.5"/>
              <rect x="2" y="18" width="8" height="4" rx="1.5" opacity="0.65"/>
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 16, color: '#0F2445', lineHeight: 1.15 }}>BizAnalyst AI</div>
            <div style={{ fontSize: 10, color: '#8896A8', letterSpacing: '0.04em' }}>DALMIA BHARAT LIMITED</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {STEPS.map((s, i) => {
            const isCompleted = stepIdx > i;
            const isCurrent   = step === s;
            const isClickable = isCompleted;
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {i > 0 && (
                  <div style={{
                    width: 22, height: 1.5, borderRadius: 1,
                    background: stepIdx > i - 1 ? 'linear-gradient(90deg,#0A5C47,#1B3A6B)' : 'rgba(15,36,69,0.1)'
                  }} />
                )}
                <div
                  onClick={() => isClickable && handleStepClick(s)}
                  title={isClickable ? `Go back to ${STEP_LABELS[i]}` : ''}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    fontSize: 11, fontWeight: isCurrent ? 600 : 400,
                    color: isCurrent ? '#0F2445' : isCompleted ? '#0A5C47' : '#BBC4CF',
                    cursor: isClickable ? 'pointer' : 'default',
                    padding: '4px 6px', borderRadius: 7, transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { if (isClickable) e.currentTarget.style.background = 'rgba(10,92,71,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, fontWeight: 700,
                    background: isCurrent ? 'linear-gradient(135deg,#0F2445,#1B3A6B)' : isCompleted ? 'linear-gradient(135deg,#0A5C47,#0F6E56)' : 'rgba(15,36,69,0.07)',
                    color: isCurrent || isCompleted ? '#fff' : '#BBC4CF',
                    boxShadow: isCurrent ? '0 2px 6px rgba(15,36,69,0.3)' : 'none',
                    transition: 'all 0.2s'
                  }}>{isCompleted ? '✓' : i + 1}</div>
                  <span>{STEP_LABELS[i]}</span>
                </div>
              </div>
            );
          })}
          <div style={{ marginLeft: 12 }}><ApiKeyModal onSave={setApiKey} /></div>
        </div>
      </nav>

      {step !== 'upload' && step !== 'report' && (
        <div style={{ maxWidth: 980, margin: '0 auto', padding: '1rem 1.5rem 0' }}>
          <button onClick={handleBack} style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            background: '#fff', border: '0.5px solid rgba(15,36,69,0.18)',
            borderRadius: 8, padding: '7px 14px',
            fontSize: 12, fontWeight: 500, color: '#4A5568',
            cursor: 'pointer', boxShadow: '0 1px 4px rgba(15,36,69,0.06)', transition: 'all 0.15s'
          }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F4F6FB'; e.currentTarget.style.color = '#0F2445'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#4A5568'; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Back to {STEP_LABELS[stepIdx - 1]}
          </button>
        </div>
      )}

      <main style={{ maxWidth: 980, margin: '0 auto', padding: '1.5rem 1.5rem 2rem' }}>
        {step === 'upload'  && <UploadZone onFileLoaded={handleFileLoaded} />}
        {step === 'preview' && fileData && (
          <DataPreview
            headers={fileData.headers} data={fileData.data}
            fileName={fileData.fileName} onReset={handleReset}
            onGenerate={handlePreviewNext} loading={!!status}
          />
        )}
        {step === 'columns' && fileData && (
          <ColumnSelector
            headers={fileData.headers} data={fileData.data}
            aiSuggestion={aiSuggestion}
            onConfirm={handleColumnsConfirmed}
            onSkip={() => handleColumnsConfirmed(
              aiSuggestion?.keyColumns || getNumericColumns(fileData.headers, fileData.data).slice(0, 6)
            )}
          />
        )}
        {step === 'chat' && fileData && (
          <ChatBot
            fileName={fileData.fileName}
            confirmedColumns={confirmedColumns}
            onInstructionsReady={handleInstructionsReady}
          />
        )}
        <StatusBar message={status} error={error} />
        {step === 'report' && report && (
          <ReportPage
            ai={report} headers={fileData.headers}
            data={fileData.data} fileName={fileData.fileName}
            confirmedColumns={confirmedColumns} onReset={handleReset}
          />
        )}
      </main>

      {step === 'upload' && (
        <footer style={{ textAlign: 'center', padding: '1.5rem', fontSize: 11, color: '#BBC4CF', borderTop: '0.5px solid rgba(15,36,69,0.06)' }}>
          © {new Date().getFullYear()} Dalmia Bharat Limited — Internal Business Intelligence Tool
        </footer>
      )}
    </div>
  );
}