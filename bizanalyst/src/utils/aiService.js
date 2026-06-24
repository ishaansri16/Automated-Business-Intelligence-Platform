const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// ─── Layer 2: AI Column Understanding ──────────────────────────────────────
// Sends column names + sample data to AI → AI picks the best business metrics
// Works for ANY file type: sales, production, HR, finance, logistics, etc.

export async function detectKeyColumns(apiKey, columnMetadata, fileName) {
  const prompt = `You are a senior data analyst. I have an Excel file called "${fileName}" with ${columnMetadata.length} columns.

Here are all the columns with their data types and sample values:
${JSON.stringify(columnMetadata, null, 2)}

Your job is to identify the KEY BUSINESS METRIC columns that should be used for charts, trends, and forecasting.

Rules:
- Pick columns that represent BUSINESS PERFORMANCE (revenue, sales, profit, quantity, cost, production volume, etc.)
- IGNORE columns that are: IDs, codes, dates, names, addresses, fixed rates (like GST=18 always), binary flags
- IGNORE columns with fewer than 10 unique values unless they are critically important
- Pick between 4-8 columns maximum
- The FIRST column you list will be the PRIMARY metric used for trend and forecast charts — make it the most important business metric

Respond ONLY with a valid JSON object like this:
{
  "primaryColumn": "column_name_here",
  "keyColumns": ["col1", "col2", "col3", "col4"],
  "businessDomain": "e.g. Cement Sales Operations / Manufacturing / HR / Finance",
  "reasoning": "one sentence explaining your choices"
}`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content || '';
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();

  try {
    const result = JSON.parse(cleaned);
    return result;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    return null; // fallback gracefully
  }
}

// ─── Layer 3: Full Report Generation ───────────────────────────────────────
export async function generateAIReport(apiKey, summary, fileName, userInstructions, confirmedColumns) {
  const prompt = `You are a senior business analyst at a top-tier consulting firm.
Analyse the following dataset from "${fileName}" and produce a deep, precise business intelligence report.

SPECIAL FOCUS INSTRUCTIONS FROM USER:
${userInstructions || 'Generate a comprehensive business analysis covering all key metrics, trends, and insights.'}

KEY COLUMNS CONFIRMED FOR ANALYSIS:
${confirmedColumns ? confirmedColumns.join(', ') : 'Use the numeric columns in the summary'}

DATASET SUMMARY:
${JSON.stringify({ ...summary, fileName }, null, 2)}

Respond ONLY with a valid JSON object. No markdown, no code fences, no preamble. Pure JSON only.

{
  "reportTitle": "string — specific title based on actual data",
  "businessContext": "string — inferred domain (e.g. Cement Sales Operations)",
  "execSummary": "string — 4-5 sentences with SPECIFIC numbers from the data",
  "kpis": [
    {
      "label": "string — KPI name",
      "value": "string — formatted value using Indian format (₹2.4Cr / 1,234 / 18.3%)",
      "delta": "string — change or trend description",
      "trend": "up | down | neutral",
      "insight": "string — one sentence with a specific number"
    }
  ],
  "swot": {
    "strengths": ["3 strings — based on HIGH performing metrics from data"],
    "weaknesses": ["3 strings — based on LOW or VOLATILE metrics from data"],
    "opportunities": ["3 strings — data-driven growth opportunities"],
    "threats": ["3 strings — risks from anomalies, high CV, or declining trends"]
  },
  "recommendations": [
    {
      "priority": "high | medium | low",
      "title": "string",
      "detail": "2 sentences referencing specific numbers",
      "expectedImpact": "string — quantified outcome in Indian format"
    }
  ],
  "forecastInsight": "string — forecast direction with projected values",
  "primaryMetricLabel": "string — human readable label for primary metric",
  "keyFindings": ["4 strings — each must contain a specific number from data"],
  "riskFlags": [
    { "flag": "string", "severity": "high | medium | low", "detail": "string" }
  ]
}

Rules:
- KPIs: exactly 6
- Recommendations: exactly 4
- keyFindings: exactly 4
- riskFlags: 2-3
- All currency in Indian Rupee format: ₹2.4Cr, ₹45L, ₹1.2K
- Every single insight MUST reference a real number from the summary
- Return ONLY the JSON object`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 2500
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err?.error?.message || `API error ${response.status}`;
    if (response.status === 401) throw new Error('Invalid API key. Please check your Groq API key.');
    if (response.status === 429) throw new Error('Rate limit reached. Please wait a moment and try again.');
    throw new Error(msg);
  }

  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content || '';
  if (!raw) throw new Error('No response received. Please try again.');

  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Could not parse AI response. Please try again.');
  }
}
