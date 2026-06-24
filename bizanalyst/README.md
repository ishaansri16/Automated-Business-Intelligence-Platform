# Automated Business Intelligence Platform

An AI-powered platform that converts any Excel file into a professional business intelligence report in under 30 seconds — featuring smart column detection, forecasting, SWOT analysis, KPIs, draggable What-If scenario simulation, anomaly detection, and one-click PowerPoint export. Built with React.js and Groq AI.

---

## Features

- **3-Layer Smart Column Detection** — Statistical scoring + AI understanding + User confirmation
- **Custom Chatbot** — Give specific focus instructions before generating the report
- **AI Generated Report** — Executive summary, 6 KPIs, SWOT analysis, 4 strategic recommendations and risk flags
- **6-Period Forecasting** — Linear Regression (OLS) + Holt's Double Exponential Smoothing
- **Anomaly Detection** — Z-Score based flagging of unusual data points
- **Pearson Correlation Analysis** — Identifies which metrics move together
- **Draggable What-If Scenario Simulation** — Drag any chart point to simulate business scenarios with feasibility ratings
- **Metrics Dashboard** — Health scores, sparklines and detailed statistics for all selected columns
- **PowerPoint Export** — 6-slide professional deck with one click
- **Back Navigation** — Move freely between all 5 steps

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js 18 | Frontend framework |
| Recharts 2.x | Interactive draggable charts |
| SheetJS (xlsx) | Excel file reading in browser |
| PptxGenJS 3.12 | PowerPoint generation |
| Groq API (LLaMA 3.3 70B) | AI business analysis — Free tier |

---

## Algorithms Used

| Algorithm | Purpose |
|---|---|
| Linear Regression (OLS) | Trend direction and R² quality score |
| Holt's Double Exponential Smoothing | 6-period ahead forecasting with trend |
| Moving Average (5-period) | Noise reduction in trend line |
| Z-Score Anomaly Detection | Flag unusual data points beyond 2.5 std dev |
| Pearson Correlation | Relationship strength between metrics |
| Coefficient of Variation | Business volatility and risk measurement |
| Smart Column Scoring | Auto-detect key business metrics from any file |

---

## How to Run

### Prerequisites
- Node.js — download from [nodejs.org](https://nodejs.org) (LTS version)
- Free Groq API key — get from [console.groq.com](https://console.groq.com)

### Steps

**1. Clone the repository**