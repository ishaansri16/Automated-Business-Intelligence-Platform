// ─── Smart Column Scorer — Layer 1 ─────────────────────────────────────────
// Works for ANY Excel file — sales, production, HR, finance, logistics, etc.

export function getNumericColumns(headers, data) {
  const sampleSize = Math.min(data.length, 50);
  const sample = data.slice(0, sampleSize);

  const candidates = headers.filter(h =>
    sample.filter(r => r[h] !== '' && !isNaN(parseFloat(r[h]))).length > sampleSize * 0.5
  );

  const scored = candidates.map(h => {
    const vals = data.slice(0, 300).map(r => parseFloat(r[h])).filter(v => !isNaN(v));
    const unique = new Set(vals).size;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length;
    const cv = mean !== 0 ? Math.sqrt(variance) / Math.abs(mean) : 0;
    // Penalise low-unique columns (IDs, grades, fixed rates)
    const uniqueScore = unique < 3 ? 0.001 : unique < 8 ? 0.1 : unique < 20 ? 0.5 : 1;
    // Penalise columns that look like IDs or codes (all integers, low range)
    const range = Math.max(...vals) - Math.min(...vals);
    const rangeScore = range < 10 ? 0.1 : 1;
    return { h, score: cv * uniqueScore * rangeScore * Math.log(unique + 1), unique, mean, cv };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map(s => s.h);
}

export function getCategoricalColumns(headers, data) {
  const numCols = new Set(getNumericColumns(headers, data));
  return headers.filter(h => !numCols.has(h));
}

export function getColumnValues(data, col) {
  return data.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
}

export function columnStats(data, col) {
  const vals = getColumnValues(data, col);
  if (!vals.length) return null;
  const n = vals.length;
  const sum = vals.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const sorted = [...vals].sort((a, b) => a - b);
  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[Math.floor(n / 2)];
  const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
  const std = Math.sqrt(variance);
  const min = sorted[0];
  const max = sorted[n - 1];
  const q1 = sorted[Math.floor(n * 0.25)];
  const q3 = sorted[Math.floor(n * 0.75)];
  const pctChange = n > 1 && vals[0] !== 0
    ? ((vals[n - 1] - vals[0]) / Math.abs(vals[0])) * 100 : 0;
  const cv = mean !== 0 ? (std / Math.abs(mean)) * 100 : 0;
  const firstQuartAvg = vals.slice(0, Math.max(1, Math.floor(n * 0.25)))
    .reduce((a, b) => a + b, 0) / Math.max(1, Math.floor(n * 0.25));
  const lastQuartAvg = vals.slice(Math.floor(n * 0.75))
    .reduce((a, b) => a + b, 0) / Math.max(1, n - Math.floor(n * 0.75));
  const growthRate = firstQuartAvg !== 0
    ? ((lastQuartAvg - firstQuartAvg) / Math.abs(firstQuartAvg)) * 100 : 0;
  return { n, sum, mean, median, std, min, max, q1, q3, pctChange, cv, growthRate, vals };
}

// ─── Linear Regression (OLS) ───────────────────────────────────────────────
export function linearRegression(vals) {
  const n = vals.length;
  if (n < 2) return { slope: 0, intercept: vals[0] || 0, r2: 0 };
  const sumX = (n * (n - 1)) / 2;
  const sumY = vals.reduce((a, b) => a + b, 0);
  const sumXY = vals.reduce((s, y, i) => s + i * y, 0);
  const sumXX = vals.reduce((s, _, i) => s + i * i, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const meanY = sumY / n;
  const ssTot = vals.reduce((s, y) => s + Math.pow(y - meanY, 2), 0);
  const ssRes = vals.reduce((s, y, i) => s + Math.pow(y - (slope * i + intercept), 2), 0);
  const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0;
  return { slope, intercept, r2 };
}

// ─── Holt's Double Exponential Smoothing ───────────────────────────────────
export function holtSmoothing(vals, alpha = 0.3, beta = 0.1) {
  if (vals.length < 2) return { smoothed: vals, forecast: [] };
  let level = vals[0];
  let trend = vals[1] - vals[0];
  const smoothed = [level];
  for (let i = 1; i < vals.length; i++) {
    const prevLevel = level;
    level = alpha * vals[i] + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
    smoothed.push(level);
  }
  const forecast = [];
  for (let h = 1; h <= 6; h++) forecast.push(Math.max(0, level + h * trend));
  return { smoothed, forecast };
}

// ─── Moving Average ─────────────────────────────────────────────────────────
export function movingAverage(vals, window = 5) {
  return vals.map((_, i) => {
    if (i < window - 1) return null;
    const slice = vals.slice(i - window + 1, i + 1);
    return slice.reduce((a, b) => a + b, 0) / window;
  });
}

// ─── Anomaly Detection (Z-score) ────────────────────────────────────────────
export function detectAnomalies(vals, threshold = 2.5) {
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const std = Math.sqrt(vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length);
  return vals.map((v, i) => ({
    index: i, value: v,
    zScore: std > 0 ? Math.abs((v - mean) / std) : 0,
    isAnomaly: std > 0 && Math.abs((v - mean) / std) > threshold
  })).filter(d => d.isAnomaly);
}

// ─── Pearson Correlation ────────────────────────────────────────────────────
export function pearsonCorrelation(x, y) {
  const n = Math.min(x.length, y.length);
  if (n < 3) return 0;
  const xs = x.slice(0, n), ys = y.slice(0, n);
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, xi, i) => s + (xi - mx) * (ys[i] - my), 0);
  const den = Math.sqrt(
    xs.reduce((s, xi) => s + Math.pow(xi - mx, 2), 0) *
    ys.reduce((s, yi) => s + Math.pow(yi - my, 2), 0)
  );
  return den > 0 ? num / den : 0;
}

// ─── Sample array for charts ────────────────────────────────────────────────
export function sampleArray(arr, maxPoints = 50) {
  if (arr.length <= maxPoints) return arr;
  const step = Math.ceil(arr.length / maxPoints);
  return arr.filter((_, i) => i % step === 0);
}

// ─── Build column metadata for AI Layer 2 ───────────────────────────────────
export function buildColumnMetadata(headers, data) {
  const sampleSize = Math.min(data.length, 10);
  return headers.map(h => {
    const samples = data.slice(0, sampleSize).map(r => r[h]).filter(v => v !== '');
    const numericCount = samples.filter(v => !isNaN(parseFloat(v))).length;
    const isNumeric = numericCount > samples.length * 0.6;
    let stats = null;
    if (isNumeric) {
      const vals = getColumnValues(data.slice(0, 200), h);
      const unique = new Set(vals).size;
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      stats = { unique, mean: +mean.toFixed(2), min: +Math.min(...vals).toFixed(2), max: +Math.max(...vals).toFixed(2) };
    }
    return {
      name: h,
      type: isNumeric ? 'numeric' : 'categorical',
      sampleValues: samples.slice(0, 5).map(v => String(v).slice(0, 30)),
      stats
    };
  });
}

// ─── Full dataset summary for AI report ─────────────────────────────────────
export function buildDataSummary(headers, data, selectedColumns) {
  // Use AI-selected columns if provided, otherwise use smart scorer
  const numCols = selectedColumns && selectedColumns.length > 0
    ? selectedColumns
    : getNumericColumns(headers, data);

  const catCols = headers.filter(h => !numCols.includes(h));

  const numericStats = {};
  numCols.slice(0, 10).forEach(col => {
    const s = columnStats(data, col);
    if (s) {
      numericStats[col] = {
        count: s.n,
        sum: +s.sum.toFixed(2),
        mean: +s.mean.toFixed(2),
        median: +s.median.toFixed(2),
        std: +s.std.toFixed(2),
        min: +s.min.toFixed(2),
        max: +s.max.toFixed(2),
        q1: +s.q1.toFixed(2),
        q3: +s.q3.toFixed(2),
        pctChange: +s.pctChange.toFixed(2),
        coefficientOfVariation: +s.cv.toFixed(2),
        growthRate: +s.growthRate.toFixed(2)
      };
    }
  });

  const categoricalInfo = {};
  catCols.slice(0, 5).forEach(col => {
    const freq = {};
    data.forEach(r => { const v = String(r[col]).trim(); if (v) freq[v] = (freq[v] || 0) + 1; });
    categoricalInfo[col] = Object.entries(freq)
      .sort((a, b) => b[1] - a[1]).slice(0, 8)
      .map(([val, count]) => ({ val, count, pct: +((count / data.length) * 100).toFixed(1) }));
  });

  const correlations = {};
  const topNum = numCols.slice(0, 6);
  topNum.forEach((c1, i) => {
    topNum.slice(i + 1).forEach(c2 => {
      const v1 = getColumnValues(data, c1);
      const v2 = getColumnValues(data, c2);
      const r = pearsonCorrelation(v1, v2);
      if (Math.abs(r) > 0.3) correlations[`${c1} vs ${c2}`] = +r.toFixed(3);
    });
  });

  return {
    fileName: '',
    totalRows: data.length,
    totalCols: headers.length,
    allColumns: headers,
    selectedNumericColumns: numCols.slice(0, 10),
    categoricalColumns: catCols.slice(0, 10),
    numericStats,
    categoricalInfo,
    correlations,
    sampleRows: data.slice(0, 3)
  };
}
