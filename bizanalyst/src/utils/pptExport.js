import PptxGenJS from 'pptxgenjs';

const NAVY  = '1B3A6B';
const WHITE = 'FFFFFF';
const GREEN = '0F6E56';
const AMBER = 'D85A30';
const LIGHT = 'EEF2FF';
const BG    = 'F6F5F2';
const GRAY  = '555555';
const RED   = 'A32D2D';
const ORANGE= '854F0B';
const BLUE  = '185FA5';

function addSlideTitle(slide, title) {
  slide.addShape('rect', { x: 0, y: 0, w: 13.33, h: 0.72, fill: { color: NAVY } });
  slide.addText(title, {
    x: 0.4, y: 0.12, w: 12.5, h: 0.5,
    fontSize: 16, bold: true, color: WHITE, fontFace: 'Inter'
  });
}

function addFooter(slide, pageNum, total) {
  slide.addShape('line', { x: 0.4, y: 7.2, w: 12.5, h: 0, line: { color: 'DDDDDD', width: 0.5 } });
  slide.addText(`BizAnalyst AI  •  Page ${pageNum} of ${total}`, {
    x: 0.4, y: 7.25, w: 12.5, h: 0.25,
    fontSize: 8, color: 'AAAAAA', align: 'right'
  });
}

export async function exportToPowerPoint(ai, parsedData, fileName) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = ai.reportTitle || 'Business Intelligence Report';
  pptx.author = 'BizAnalyst AI';

  const TOTAL_SLIDES = 6;

  // ── SLIDE 1: Cover ─────────────────────────────────────────────────────────
  const s1 = pptx.addSlide();
  s1.background = { color: NAVY };
  s1.addShape('rect', { x: 0, y: 5.8, w: 13.33, h: 1.7, fill: { color: '152e57' } });
  s1.addShape('rect', { x: 0.5, y: 3.2, w: 3.5, h: 0.06, fill: { color: AMBER } });
  s1.addText('BUSINESS INTELLIGENCE REPORT', {
    x: 0.5, y: 1.3, w: 12, h: 0.45,
    fontSize: 11, color: '8AAAC8', bold: true, charSpacing: 2, fontFace: 'Inter'
  });
  s1.addText(ai.reportTitle || 'Business Intelligence Report', {
    x: 0.5, y: 1.8, w: 12, h: 1.3,
    fontSize: 34, bold: true, color: WHITE, fontFace: 'Inter', lineSpacingMultiple: 1.1
  });
  s1.addText(ai.businessContext || '', {
    x: 0.5, y: 3.35, w: 10, h: 0.45,
    fontSize: 14, color: 'B0C4E0', fontFace: 'Inter'
  });
  s1.addText([
    { text: `File: `, options: { bold: true, color: '8AAAC8' } },
    { text: fileName, options: { color: WHITE } }
  ], { x: 0.5, y: 6.05, w: 8, h: 0.35, fontSize: 11, fontFace: 'Inter' });
  s1.addText([
    { text: `Records: `, options: { bold: true, color: '8AAAC8' } },
    { text: `${parsedData.length.toLocaleString()}  `, options: { color: WHITE } },
    { text: `Generated: `, options: { bold: true, color: '8AAAC8' } },
    { text: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }), options: { color: WHITE } }
  ], { x: 0.5, y: 6.45, w: 10, h: 0.35, fontSize: 11, fontFace: 'Inter' });

  // ── SLIDE 2: Executive Summary + KPIs ──────────────────────────────────────
  const s2 = pptx.addSlide();
  s2.background = { color: BG };
  addSlideTitle(s2, 'Executive Summary & Key Performance Indicators');
  addFooter(s2, 2, TOTAL_SLIDES);

  // Exec summary box
  s2.addShape('rect', { x: 0.4, y: 0.85, w: 12.5, h: 1.6, fill: { color: LIGHT }, line: { color: NAVY, width: 1 } });
  s2.addShape('rect', { x: 0.4, y: 0.85, w: 0.1, h: 1.6, fill: { color: NAVY } });
  s2.addText(ai.execSummary || '', {
    x: 0.65, y: 0.9, w: 12.1, h: 1.5,
    fontSize: 10.5, color: '1a1a1a', valign: 'middle', wrap: true, fontFace: 'Inter', lineSpacingMultiple: 1.4
  });

  // KPI cards — 3+3
  const kpis = (ai.kpis || []).slice(0, 6);
  kpis.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.4 + col * 4.18;
    const y = 2.65 + row * 2.0;
    s2.addShape('rect', { x, y, w: 4.0, h: 1.75, fill: { color: WHITE }, line: { color: 'DDDDDD', width: 0.5 } });
    s2.addShape('rect', { x, y, w: 4.0, h: 0.06, fill: { color: k.trend === 'up' ? GREEN : k.trend === 'down' ? RED : NAVY } });
    s2.addText(k.label, { x: x + 0.15, y: y + 0.14, w: 3.7, h: 0.35, fontSize: 9.5, color: GRAY, fontFace: 'Inter' });
    s2.addText(k.value, { x: x + 0.15, y: y + 0.45, w: 3.7, h: 0.65, fontSize: 22, bold: true, color: NAVY, fontFace: 'Inter' });
    s2.addText(k.delta || '', { x: x + 0.15, y: y + 1.1, w: 3.7, h: 0.3, fontSize: 9, color: k.trend === 'up' ? GREEN : k.trend === 'down' ? RED : GRAY, fontFace: 'Inter' });
    s2.addText(k.insight || '', { x: x + 0.15, y: y + 1.38, w: 3.7, h: 0.3, fontSize: 8, color: '999999', fontFace: 'Inter', wrap: true });
  });

  // ── SLIDE 3: Key Findings + Risk Flags ─────────────────────────────────────
  const s3 = pptx.addSlide();
  s3.background = { color: BG };
  addSlideTitle(s3, 'Key Findings & Risk Assessment');
  addFooter(s3, 3, TOTAL_SLIDES);

  s3.addText('KEY FINDINGS', { x: 0.4, y: 0.85, w: 6, h: 0.3, fontSize: 9, bold: true, color: NAVY, charSpacing: 1.5, fontFace: 'Inter' });
  const findings = ai.keyFindings || [];
  findings.slice(0, 4).forEach((f, i) => {
    const y = 1.25 + i * 1.35;
    s3.addShape('rect', { x: 0.4, y, w: 6.0, h: 1.2, fill: { color: WHITE }, line: { color: 'EEEEEE', width: 0.5 } });
    s3.addShape('ellipse', { x: 0.55, y: y + 0.35, w: 0.5, h: 0.5, fill: { color: NAVY } });
    s3.addText(String(i + 1), { x: 0.55, y: y + 0.35, w: 0.5, h: 0.5, fontSize: 12, bold: true, color: WHITE, align: 'center', valign: 'middle', fontFace: 'Inter' });
    s3.addText(f, { x: 1.2, y: y + 0.2, w: 5.0, h: 0.85, fontSize: 10, color: '1a1a1a', valign: 'middle', wrap: true, fontFace: 'Inter', lineSpacingMultiple: 1.35 });
  });

  s3.addText('RISK FLAGS', { x: 7.0, y: 0.85, w: 5.9, h: 0.3, fontSize: 9, bold: true, color: RED, charSpacing: 1.5, fontFace: 'Inter' });
  const risks = ai.riskFlags || [];
  risks.slice(0, 3).forEach((r, i) => {
    const y = 1.25 + i * 1.8;
    const sevColor = r.severity === 'high' ? RED : r.severity === 'medium' ? ORANGE : BLUE;
    s3.addShape('rect', { x: 7.0, y, w: 5.9, h: 1.6, fill: { color: r.severity === 'high' ? 'FFF0F0' : r.severity === 'medium' ? 'FFF8EE' : 'EEF4FF' }, line: { color: sevColor, width: 0.5 } });
    s3.addText(r.severity.toUpperCase(), { x: 7.1, y: y + 0.1, w: 1.2, h: 0.3, fontSize: 8, bold: true, color: sevColor, fontFace: 'Inter' });
    s3.addText(r.flag, { x: 7.1, y: y + 0.35, w: 5.6, h: 0.35, fontSize: 11, bold: true, color: '1a1a1a', fontFace: 'Inter' });
    s3.addText(r.detail, { x: 7.1, y: y + 0.72, w: 5.6, h: 0.75, fontSize: 9.5, color: GRAY, wrap: true, fontFace: 'Inter', lineSpacingMultiple: 1.35 });
  });

  // ── SLIDE 4: SWOT Analysis ─────────────────────────────────────────────────
  const s4 = pptx.addSlide();
  s4.background = { color: BG };
  addSlideTitle(s4, 'SWOT Analysis');
  addFooter(s4, 4, TOTAL_SLIDES);

  const swotConfig = [
    { key: 'strengths',    label: 'STRENGTHS',    bg: 'EAF3DE', tc: '27500A', bc: '3B6D11', accent: GREEN,  x: 0.4,  y: 0.85 },
    { key: 'weaknesses',   label: 'WEAKNESSES',   bg: 'FAEEDA', tc: '633806', bc: '854F0B', accent: AMBER,  x: 6.87, y: 0.85 },
    { key: 'opportunities',label: 'OPPORTUNITIES',bg: 'E6F1FB', tc: '0C447C', bc: '185FA5', accent: BLUE,   x: 0.4,  y: 4.05 },
    { key: 'threats',      label: 'THREATS',      bg: 'FCEBEB', tc: '791F1F', bc: 'A32D2D', accent: RED,    x: 6.87, y: 4.05 }
  ];
  swotConfig.forEach(sw => {
    const items = (ai.swot?.[sw.key] || []).slice(0, 3);
    s4.addShape('rect', { x: sw.x, y: sw.y, w: 6.2, h: 3.0, fill: { color: sw.bg }, line: { color: sw.bc, width: 0.5 } });
    s4.addShape('rect', { x: sw.x, y: sw.y, w: 6.2, h: 0.38, fill: { color: sw.bc } });
    s4.addText(sw.label, { x: sw.x + 0.15, y: sw.y + 0.06, w: 5.9, h: 0.28, fontSize: 10, bold: true, color: WHITE, charSpacing: 1.2, fontFace: 'Inter' });
    items.forEach((item, i) => {
      s4.addShape('rect', { x: sw.x + 0.15, y: sw.y + 0.55 + i * 0.78, w: 0.06, h: 0.55, fill: { color: sw.bc } });
      s4.addText(item, { x: sw.x + 0.35, y: sw.y + 0.55 + i * 0.78, w: 5.65, h: 0.68, fontSize: 10, color: sw.tc, wrap: true, valign: 'middle', fontFace: 'Inter', lineSpacingMultiple: 1.3 });
    });
  });

  // ── SLIDE 5: Forecast & Trend ──────────────────────────────────────────────
  const s5 = pptx.addSlide();
  s5.background = { color: BG };
  addSlideTitle(s5, 'Trend Analysis & Forecast (Next 6 Periods)');
  addFooter(s5, 5, TOTAL_SLIDES);

  // Forecast insight text
  s5.addShape('rect', { x: 0.4, y: 0.85, w: 12.5, h: 0.8, fill: { color: LIGHT }, line: { color: NAVY, width: 0.8 } });
  s5.addText(`📈  ${ai.forecastInsight || 'Forecast based on linear regression and Holt exponential smoothing.'}`, {
    x: 0.6, y: 0.9, w: 12.1, h: 0.7,
    fontSize: 11, color: NAVY, valign: 'middle', wrap: true, fontFace: 'Inter'
  });

  // Method description box
  s5.addShape('rect', { x: 0.4, y: 1.8, w: 12.5, h: 3.8, fill: { color: WHITE }, line: { color: 'EEEEEE', width: 0.5 } });
  s5.addText('Forecast Methodology', { x: 0.6, y: 1.95, w: 12, h: 0.4, fontSize: 12, bold: true, color: NAVY, fontFace: 'Inter' });

  const methods = [
    { name: 'Linear Regression (OLS)', desc: 'Identifies the overall direction and slope of the primary metric over time. Provides a baseline trend line and R² goodness-of-fit score.' },
    { name: "Holt's Exponential Smoothing", desc: 'Double exponential smoothing with trend component. Adapts to recent changes more than older data (α=0.3, β=0.1). Generates 6-period ahead forecast.' },
    { name: 'Anomaly Detection (Z-Score)', desc: 'Flags data points beyond 2.5 standard deviations from the mean. Highlights unusual spikes or drops that may indicate operational issues.' },
    { name: 'Pearson Correlation', desc: 'Measures linear relationship strength between numeric columns. Identifies which metrics move together — useful for root-cause analysis.' }
  ];
  methods.forEach((m, i) => {
    const y = 2.45 + i * 0.77;
    s5.addShape('ellipse', { x: 0.6, y: y + 0.08, w: 0.22, h: 0.22, fill: { color: NAVY } });
    s5.addText(m.name, { x: 0.95, y, w: 3.5, h: 0.3, fontSize: 10, bold: true, color: NAVY, fontFace: 'Inter' });
    s5.addText(m.desc, { x: 0.95, y: y + 0.28, w: 11.6, h: 0.42, fontSize: 9, color: GRAY, wrap: true, fontFace: 'Inter', lineSpacingMultiple: 1.3 });
  });

  // ── SLIDE 6: Strategic Recommendations ────────────────────────────────────
  const s6 = pptx.addSlide();
  s6.background = { color: BG };
  addSlideTitle(s6, 'Strategic Recommendations');
  addFooter(s6, 6, TOTAL_SLIDES);

  const recos = (ai.recommendations || []).slice(0, 4);
  recos.forEach((r, i) => {
    const y = 0.9 + i * 1.55;
    const priColor = r.priority === 'high' ? RED : r.priority === 'medium' ? ORANGE : BLUE;
    const priBg   = r.priority === 'high' ? 'FFF0F0' : r.priority === 'medium' ? 'FFF8EE' : 'EEF4FF';
    s6.addShape('rect', { x: 0.4, y, w: 12.5, h: 1.38, fill: { color: WHITE }, line: { color: 'EEEEEE', width: 0.5 } });
    s6.addShape('rect', { x: 0.4, y, w: 0.14, h: 1.38, fill: { color: priColor } });
    s6.addShape('rect', { x: 0.62, y: y + 0.1, w: 1.0, h: 0.32, fill: { color: priBg }, line: { color: priColor, width: 0.5 } });
    s6.addText(r.priority.toUpperCase(), { x: 0.62, y: y + 0.1, w: 1.0, h: 0.32, fontSize: 8, bold: true, color: priColor, align: 'center', valign: 'middle', fontFace: 'Inter' });
    s6.addText(r.title, { x: 1.75, y: y + 0.1, w: 10.9, h: 0.35, fontSize: 12, bold: true, color: '1a1a1a', fontFace: 'Inter' });
    s6.addText(r.detail, { x: 0.65, y: y + 0.5, w: 10.5, h: 0.45, fontSize: 9.5, color: GRAY, wrap: true, fontFace: 'Inter', lineSpacingMultiple: 1.3 });
    if (r.expectedImpact) {
      s6.addText(`Expected impact: ${r.expectedImpact}`, { x: 0.65, y: y + 0.98, w: 11.5, h: 0.3, fontSize: 9, color: GREEN, fontFace: 'Inter', italic: true });
    }
  });

  const safeTitle = (ai.reportTitle || 'BizAnalyst_Report').replace(/[^a-zA-Z0-9_\- ]/g, '').replace(/\s+/g, '_');
  await pptx.writeFile({ fileName: `${safeTitle}.pptx` });
}
