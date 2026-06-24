import React, { useState, useRef, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
  getColumnValues, columnStats,
  linearRegression, holtSmoothing, movingAverage,
  sampleArray, detectAnomalies, pearsonCorrelation
} from '../utils/analytics';

const NAVY2 = '#1B3A6B';
const GREEN = '#0A5C47';
const AMBER = '#B85C00';
const RED   = '#8B2020';
const GOLD  = '#C9A84C';
const NAVY  = '#0F2445';

const fmt = v => {
  if (v === null || v === undefined) return '';
  const abs = Math.abs(v);
  if (abs >= 1e7) return '₹' + (v / 1e7).toFixed(2) + 'Cr';
  if (abs >= 1e5) return '₹' + (v / 1e5).toFixed(2) + 'L';
  if (abs >= 1e3) return (v / 1e3).toFixed(1) + 'K';
  return Number(v.toFixed(2)).toLocaleString();
};
const pct = v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';

function computeWhatIf(originalVal, targetVal, relatedCols, data, primaryCol) {
  if (!originalVal) return { changePct: 0, direction: 'neutral', drivers: [] };
  const changePct = ((targetVal - originalVal) / Math.abs(originalVal)) * 100;
  const direction = targetVal > originalVal ? 'increase' : 'decrease';
  const results = [];
  relatedCols.forEach(col => {
    if (col === primaryCol) return;
    const vals = getColumnValues(data, col);
    if (!vals.length) return;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const corr = pearsonCorrelation(getColumnValues(data, primaryCol), vals);
    if (Math.abs(corr) < 0.15) return;
    const requiredChangePct = changePct * Math.abs(corr);
    const requiredVal = mean * (1 + requiredChangePct / 100);
    const abs = Math.abs(requiredChangePct);
    const feasibility = abs < 10 ? 'Easy' : abs < 25 ? 'Moderate' : abs < 50 ? 'Challenging' : 'Very Challenging';
    results.push({ col, currentMean: mean, requiredVal, requiredChangePct, correlation: corr, feasibility });
  });
  results.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
  return { changePct, direction, drivers: results.slice(0, 5) };
}

const feasColor = f =>
  f === 'Easy' ? GREEN : f === 'Moderate' ? AMBER : f === 'Challenging' ? '#B85C00' : RED;

function WhatIfPanel({ analysis, originalVal, targetVal, primaryCol, onClose }) {
  if (!analysis) return null;
  const { changePct, direction, drivers } = analysis;
  return (
    <div style={{
      marginTop: 12,
      background: '#fff',
      borderRadius: 12,
      border: '0.5px solid rgba(15,36,69,0.15)',
      boxShadow: '0 4px 20px rgba(15,36,69,0.12)',
      overflow: 'hidden'
    }}>
      <div style={{
        background: 'linear-gradient(135deg,#0F2445,#1B3A6B)',
        padding: '10px 14px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <div style={{ color: GOLD, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em' }}>
            WHAT-IF SCENARIO ANALYSIS
          </div>
          <div style={{ color: '#fff', fontSize: 12, fontWeight: 600, marginTop: 2 }}>
            {primaryCol}: {fmt(originalVal)} → {fmt(targetVal)}
            &nbsp;
            <span style={{ color: targetVal > originalVal ? '#6FCF97' : '#EB5757' }}>
              ({pct(changePct)} {direction})
            </span>
          </div>
        </div>
        <button onClick={onClose} style={{
          background: 'rgba(255,255,255,0.15)', border: 'none',
          borderRadius: 6, color: '#fff', cursor: 'pointer',
          padding: '4px 10px', fontSize: 13, fontWeight: 600
        }}>✕ Reset</button>
      </div>
      <div style={{ padding: '12px 14px' }}>
        {drivers.length === 0 ? (
          <p style={{ fontSize: 12, color: '#8896A8', margin: 0 }}>
            No strongly correlated columns found. Try selecting more columns in Column Selector.
          </p>
        ) : (
          <>
            <div style={{ fontSize: 11, color: '#8896A8', fontWeight: 600, marginBottom: 10 }}>
              REQUIRED CHANGES IN RELATED COLUMNS TO HIT TARGET
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 8 }}>
              {drivers.map((d, i) => (
                <div key={i} style={{
                  background: '#F8FAFD', borderRadius: 9,
                  padding: '10px 12px',
                  border: '0.5px solid rgba(15,36,69,0.08)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0F2445' }}>{d.col}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700,
                      padding: '2px 8px', borderRadius: 10,
                      background: feasColor(d.feasibility) + '20',
                      color: feasColor(d.feasibility)
                    }}>{d.feasibility}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <div style={{ flex: 1, height: 6, background: '#EEF2F8', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 3,
                        width: `${Math.min(100, Math.abs(d.requiredChangePct))}%`,
                        background: d.requiredChangePct > 0
                          ? `linear-gradient(90deg,${GREEN},#27AE60)`
                          : `linear-gradient(90deg,${RED},#EB5757)`
                      }} />
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 700, minWidth: 48, textAlign: 'right',
                      color: d.requiredChangePct > 0 ? GREEN : RED
                    }}>{pct(d.requiredChangePct)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#8896A8' }}>
                    <span>Now: <strong style={{ color: NAVY }}>{fmt(d.currentMean)}</strong></span>
                    <span>Need: <strong style={{ color: d.requiredChangePct > 0 ? GREEN : RED }}>{fmt(d.requiredVal)}</strong></span>
                  </div>
                  <div style={{ fontSize: 10, color: '#BBC4CF', marginTop: 4 }}>
                    Correlation r = {d.correlation > 0 ? '+' : ''}{d.correlation.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 10, color: '#BBC4CF', marginTop: 10, marginBottom: 0 }}>
              ℹ️ Changes are proportional to correlation strength. Actual business outcomes may vary.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function DraggableLineChart({ originalData, dataKey, color, label, height = 260, allCols, allData, primaryCol }) {
  const [chartData, setChartData] = useState(originalData);
  const [whatIf, setWhatIf]       = useState(null);
  const [dragInfo, setDragInfo]   = useState(null);
  const chartRef                  = useRef();

  useEffect(() => {
    setChartData(originalData);
    setWhatIf(null);
    setDragInfo(null);
  }, [originalData]);

  const yVals = chartData.map(d => d[dataKey]).filter(v => v != null);
  const yMin  = Math.min(...yVals) * 0.8;
  const yMax  = Math.max(...yVals) * 1.25;

  function CustomDot(props) {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null) return null;

    function onMouseDown(e) {
      e.preventDefault();
      e.stopPropagation();
      const origVal    = payload[dataKey];
      const startY     = e.clientY;
      const chartH     = chartRef.current?.offsetHeight || height;
      const valueRange = yMax - yMin;

      function onMove(ev) {
        const dy     = ev.clientY - startY;
        const delta  = -(dy / chartH) * valueRange;
        const newVal = Math.max(yMin * 0.5, origVal + delta);
        setChartData(prev =>
          prev.map(d => d.x === payload.x ? { ...d, [dataKey]: +newVal.toFixed(2) } : d)
        );
        setDragInfo({ x: payload.x, newVal: +newVal.toFixed(2), origVal });
        setWhatIf({
          analysis: computeWhatIf(origVal, newVal, allCols, allData, primaryCol),
          originalVal: origVal,
          targetVal: +newVal.toFixed(2)
        });
      }
      function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    }

    return (
      <circle
        cx={cx} cy={cy} r={7}
        fill={dragInfo?.x === payload.x ? GOLD : color}
        stroke="#fff" strokeWidth={2}
        style={{ cursor: 'ns-resize', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.3))' }}
        onMouseDown={onMouseDown}
      />
    );
  }

  function handleClose() {
    setWhatIf(null);
    setDragInfo(null);
    setChartData(originalData);
  }

  return (
    <div>
      <div style={{ fontSize: 11, color: '#8896A8', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ background: GOLD + '25', color: '#9A7A1A', borderRadius: 4, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>
          ✦ DRAG ANY DOT
        </span>
        up or down to simulate a What-If scenario
      </div>
      <div ref={chartRef}>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={chartData} margin={{ top: 10, right: 14, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,36,69,0.06)" />
            <XAxis dataKey="x" tick={{ fontSize: 10 }} tickCount={8} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={fmt} width={65} domain={[yMin, yMax]} />
            <Tooltip
              formatter={(v, n) => [fmt(v), n]}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '0.5px solid rgba(15,36,69,0.12)' }}
            />
            <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
            {dragInfo && (
              <ReferenceLine
                x={dragInfo.x} stroke={GOLD}
                strokeDasharray="5 3" strokeWidth={2}
              />
            )}
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              name={label}
              dot={<CustomDot />}
              activeDot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {whatIf && (
        <WhatIfPanel
          analysis={whatIf.analysis}
          originalVal={whatIf.originalVal}
          targetVal={whatIf.targetVal}
          primaryCol={primaryCol}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

function DraggableBarChart({ originalData, dataKey, color, label, height = 220, allCols, allData, primaryCol }) {
  const [chartData, setChartData] = useState(originalData);
  const [whatIf, setWhatIf]       = useState(null);

  useEffect(() => {
    setChartData(originalData);
    setWhatIf(null);
  }, [originalData]);

  const yVals = chartData.map(d => d[dataKey]).filter(v => v != null);
  const yMax  = Math.max(...yVals) * 1.3;

  function CustomBar(props) {
    const { x, y, width, height: barH, value, index } = props;

    function onMouseDown(e) {
      e.preventDefault();
      e.stopPropagation();
      const origVal = value;
      const startY  = e.clientY;

      function onMove(ev) {
        const dy     = ev.clientY - startY;
        const delta  = -(dy / height) * yMax;
        const newVal = Math.max(0, origVal + delta);
        setChartData(prev =>
          prev.map((d, i) => i === index ? { ...d, [dataKey]: +newVal.toFixed(2) } : d)
        );
        setWhatIf({
          analysis: computeWhatIf(origVal, newVal, allCols, allData, primaryCol),
          originalVal: origVal,
          targetVal: +newVal.toFixed(2)
        });
      }
      function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    }

    return (
      <g style={{ cursor: 'ns-resize' }} onMouseDown={onMouseDown}>
        <rect x={x} y={y} width={width} height={barH} fill={color} opacity={0.85} rx={2} />
        <rect
          x={x + 1} y={y - 5} width={width - 2} height={10}
          fill={GOLD} rx={3}
          style={{ filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.25))' }}
        />
      </g>
    );
  }

  function handleClose() {
    setWhatIf(null);
    setChartData(originalData);
  }

  return (
    <div>
      <div style={{ fontSize: 11, color: '#8896A8', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ background: GOLD + '25', color: '#9A7A1A', borderRadius: 4, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>
          ✦ DRAG BARS
        </span>
        up or down to simulate a What-If scenario
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 10, right: 5, bottom: 5, left: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,36,69,0.06)" />
          <XAxis dataKey="x" tick={{ fontSize: 10 }} tickCount={6} />
          <YAxis tick={{ fontSize: 10 }} tickFormatter={fmt} width={58} />
          <Tooltip
            formatter={(v, n) => [fmt(v), n]}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Bar dataKey={dataKey} name={label} shape={<CustomBar />} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
      {whatIf && (
        <WhatIfPanel
          analysis={whatIf.analysis}
          originalVal={whatIf.originalVal}
          targetVal={whatIf.targetVal}
          primaryCol={primaryCol}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

function SectionTitle({ icon, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      fontSize: 13, fontWeight: 600, color: '#0F2445',
      marginBottom: 12, paddingBottom: 8,
      borderBottom: '0.5px solid rgba(15,36,69,0.08)'
    }}><span>{icon}</span>{children}</div>
  );
}

function ChartCard({ children }) {
  return (
    <div style={{
      background: '#fff', border: '0.5px solid rgba(15,36,69,0.08)',
      borderRadius: 12, padding: '1.1rem', marginBottom: 16,
      boxShadow: '0 2px 10px rgba(15,36,69,0.06)'
    }}>{children}</div>
  );
}

export default function ChartsSection({ headers, data, primaryMetricLabel, confirmedColumns }) {
  const numCols = (confirmedColumns && confirmedColumns.length > 0
    ? confirmedColumns.filter(c => headers.includes(c))
    : headers.filter(h => {
        const v = data.slice(0, 20).map(r => parseFloat(r[h])).filter(v => !isNaN(v));
        return v.length > 10;
      })
  );

  if (!numCols.length) return (
    <div style={{ background: '#FFF8E1', border: '0.5px solid #F9A825', borderRadius: 8, padding: '1rem', marginBottom: 16, fontSize: 13, color: '#5D3A00' }}>
      ⚠ No numeric columns found for charting.
    </div>
  );

  const primaryCol  = numCols[0];
  const col2        = numCols[1];
  const col3        = numCols[2];
  const rawVals     = getColumnValues(data, primaryCol);
  const sampledVals = sampleArray(rawVals, 50);
  const { smoothed, forecast } = holtSmoothing(sampledVals);
  const ma          = movingAverage(sampledVals, 5);
  const anomalies   = detectAnomalies(rawVals);
  const anomalySet  = new Set(anomalies.map(a =>
    Math.round(a.index * sampledVals.length / rawVals.length)
  ));

  const trendData = sampledVals.map((v, i) => ({
    x: i + 1,
    [primaryCol]: +v.toFixed(2),
    smoothed: smoothed[i] != null ? +smoothed[i].toFixed(2) : null,
    ma: ma[i] != null ? +ma[i].toFixed(2) : null,
  }));

  const { slope, intercept, r2 } = linearRegression(sampledVals);
  const n = sampledVals.length;
  const forecastData = [
    ...sampledVals.slice(-14).map((v, i) => ({
      x: n - 14 + i + 1,
      [primaryCol]: +v.toFixed(2),
      forecast: null,
      linear: +(slope * (n - 14 + i) + intercept).toFixed(2)
    })),
    ...forecast.map((v, i) => ({
      x: n + i + 1,
      [primaryCol]: null,
      forecast: +v.toFixed(2),
      linear: +(slope * (n + i) + intercept).toFixed(2)
    }))
  ];

  const distData = col2
    ? sampleArray(getColumnValues(data, col2), 40).map((v, i) => ({ x: i + 1, [col2]: +v.toFixed(2) }))
    : [];
  const col3Data = col3
    ? sampleArray(getColumnValues(data, col3), 40).map((v, i) => ({ x: i + 1, [col3]: +v.toFixed(2) }))
    : [];

  const stats     = columnStats(data, primaryCol);
  const corrValue = col2
    ? pearsonCorrelation(getColumnValues(data, primaryCol), getColumnValues(data, col2))
    : null;

  return (
    <div>
      <ChartCard>
        <SectionTitle icon="📈">Trend Analysis — {primaryMetricLabel || primaryCol}</SectionTitle>
        <div ref={null}>
  <div style={{ fontSize: 11, color: '#8896A8', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
    <span style={{ background: GOLD + '25', color: '#9A7A1A', borderRadius: 4, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>✦ DRAG ANY DOT</span>
    up or down to simulate a What-If scenario
  </div>
  <ResponsiveContainer width="100%" height={240}>
    <LineChart data={forecastData} margin={{ top: 10, right: 14, bottom: 5, left: 10 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,36,69,0.06)" />
      <XAxis dataKey="x" tick={{ fontSize: 10 }} tickCount={8} />
      <YAxis tick={{ fontSize: 10 }} tickFormatter={fmt} width={65} />
      <Tooltip
        formatter={(v, n) => [v !== null ? fmt(v) : '–', n]}
        contentStyle={{ fontSize: 12, borderRadius: 8, border: '0.5px solid rgba(15,36,69,0.12)' }}
      />
      <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
      <ReferenceLine x={n} stroke="#ccc" strokeDasharray="4 2"
        label={{ value: 'Now', fontSize: 10, fill: '#aaa', position: 'top' }}
      />
      <Line
        type="monotone"
        dataKey={primaryCol}
        stroke={NAVY2}
        strokeWidth={2}
        name="Historical"
        dot={{ r: 4, fill: NAVY2, stroke: '#fff', strokeWidth: 1.5 }}
        connectNulls={false}
        isAnimationActive={false}
      />
      <Line
        type="monotone"
        dataKey="forecast"
        stroke="#D85A30"
        strokeWidth={2.5}
        strokeDasharray="8 4"
        name="Holt Forecast"
        dot={{ r: 5, fill: '#D85A30', stroke: '#fff', strokeWidth: 2 }}
        connectNulls={false}
        isAnimationActive={false}
      />
      <Line
        type="monotone"
        dataKey="linear"
        stroke={GREEN}
        strokeWidth={1.5}
        strokeDasharray="3 3"
        name="Linear Trend"
        dot={false}
        connectNulls={true}
        isAnimationActive={false}
      />
    </LineChart>
  </ResponsiveContainer>
</div>
      </ChartCard>

      <ChartCard>
        <SectionTitle icon="🔮">6-Period Forecast</SectionTitle>
        <div style={{ display: 'flex', gap: 20, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#4A5568' }}>R²: <strong style={{ color: r2 > 0.6 ? GREEN : r2 > 0.3 ? AMBER : RED }}>{(r2 * 100).toFixed(1)}%</strong></span>
          <span style={{ fontSize: 12, color: '#4A5568' }}>Slope: <strong style={{ color: slope >= 0 ? GREEN : RED }}>{slope >= 0 ? '+' : ''}{fmt(slope)}/period</strong></span>
          <span style={{ fontSize: 12, color: '#4A5568' }}>Next: <strong style={{ color: NAVY }}>{fmt(forecast[0])}</strong></span>
          <span style={{ fontSize: 12, color: '#4A5568' }}>Period+6: <strong style={{ color: NAVY }}>{fmt(forecast[5])}</strong></span>
        </div>
        <DraggableLineChart
          originalData={forecastData}
          dataKey={primaryCol}
          color={NAVY2}
          label="Historical"
          height={240}
          allCols={numCols}
          allData={data}
          primaryCol={primaryCol}
        />
      </ChartCard>

      <div style={{ display: 'grid', gridTemplateColumns: col3 ? '1fr 1fr' : '1fr', gap: 14 }}>
        {col2 && (
          <ChartCard>
            <SectionTitle icon="📊">{col2}</SectionTitle>
            <DraggableBarChart
              originalData={distData}
              dataKey={col2}
              color={GREEN}
              label={col2}
              height={220}
              allCols={numCols}
              allData={data}
              primaryCol={col2}
            />
          </ChartCard>
        )}
        {col3 && (
          <ChartCard>
            <SectionTitle icon="📉">{col3}</SectionTitle>
            <DraggableLineChart
              originalData={col3Data}
              dataKey={col3}
              color={AMBER}
              label={col3}
              height={220}
              allCols={numCols}
              allData={data}
              primaryCol={col3}
            />
          </ChartCard>
        )}
      </div>

      {corrValue !== null && (
        <ChartCard>
          <SectionTitle icon="🔗">
            Correlation: {primaryCol} vs {col2}
            <span style={{ marginLeft: 10, fontSize: 12, fontWeight: 400, color: Math.abs(corrValue) > 0.7 ? GREEN : Math.abs(corrValue) > 0.4 ? AMBER : '#8896A8' }}>
              r = {corrValue.toFixed(3)} ({Math.abs(corrValue) > 0.7 ? 'Strong' : Math.abs(corrValue) > 0.4 ? 'Moderate' : 'Weak'}{corrValue > 0 ? ' positive' : ' negative'})
            </span>
          </SectionTitle>
          <p style={{ fontSize: 12, color: '#4A5568', lineHeight: 1.7, margin: 0 }}>
            {Math.abs(corrValue) > 0.7
              ? `Strong ${corrValue > 0 ? 'positive' : 'negative'} relationship — changes in ${primaryCol} are closely mirrored by ${col2}.`
              : Math.abs(corrValue) > 0.4
              ? `Moderate relationship. Some dependency between ${primaryCol} and ${col2}, but other factors also influence outcomes.`
              : `Weak relationship. ${primaryCol} and ${col2} behave largely independently of each other.`}
          </p>
        </ChartCard>
      )}

      {stats && (
        <ChartCard>
          <SectionTitle icon="📐">Statistical Summary — {primaryMetricLabel || primaryCol}</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(115px,1fr))', gap: 10 }}>
            {[
              { label: 'Mean',        value: fmt(stats.mean) },
              { label: 'Median',      value: fmt(stats.median) },
              { label: 'Std Dev',     value: fmt(stats.std) },
              { label: 'Min',         value: fmt(stats.min) },
              { label: 'Max',         value: fmt(stats.max) },
              { label: 'Total',       value: fmt(stats.sum) },
              { label: 'Growth Rate', value: pct(stats.growthRate), color: stats.growthRate >= 0 ? GREEN : RED },
              { label: 'Volatility',  value: pct(stats.cv), color: stats.cv > 30 ? RED : stats.cv > 15 ? AMBER : GREEN },
            ].map(s => (
              <div key={s.label} style={{ background: '#F4F6FB', borderRadius: 8, padding: '9px 11px' }}>
                <div style={{ fontSize: 10, color: '#8896A8', marginBottom: 4, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: s.color || NAVY, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
              </div>
            ))}
          </div>
        </ChartCard>
      )}
    </div>
  );
}