// src/components/EDA.jsx
// Exploratory Data Analysis — the first thing every DS practitioner does

import { useState, useMemo } from 'react'
import {
  BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'
import { ELI5Toggle, Annotation, MetricCard, Slider, Card, MetricExplainer, ExpandableMetrics } from './UI'

// Simulated house dataset (size, price, bedrooms, age)
const RAW_DATA = Array.from({ length: 80 }, (_, i) => {
  const size  = Math.round(500 + Math.random() * 4500)
  const beds  = Math.floor(1 + Math.random() * 7)
  const age   = Math.round(1 + Math.random() * 49)
  // Inject some outliers
  const isOutlier = i < 5
  const price = isOutlier
    ? Math.round((Math.random() > 0.5 ? 2.5 : 0.3) * (120 * size + 15000 * beds - 2000 * age + 5000) / 1000)
    : Math.round((120 * size + 15000 * beds - 2000 * age + 5000 + (Math.random() - 0.5) * 60000) / 1000)
  return { size, price, beds, age, isOutlier }
})

// Correlation between two arrays
function pearson(xs, ys) {
  const n  = xs.length
  const mx = xs.reduce((a, v) => a + v, 0) / n
  const my = ys.reduce((a, v) => a + v, 0) / n
  const num = xs.reduce((a, v, i) => a + (v - mx) * (ys[i] - my), 0)
  const den = Math.sqrt(
    xs.reduce((a, v) => a + (v - mx) ** 2, 0) *
    ys.reduce((a, v) => a + (v - my) ** 2, 0)
  )
  return den === 0 ? 0 : +(num / den).toFixed(2)
}

// Histogram bins
function histogram(values, bins = 10) {
  const min = Math.min(...values), max = Math.max(...values)
  const step = (max - min) / bins
  return Array.from({ length: bins }, (_, i) => {
    const lo = min + i * step, hi = lo + step
    return {
      range: `${Math.round(lo)}–${Math.round(hi)}`,
      count: values.filter(v => v >= lo && (i === bins - 1 ? v <= hi : v < hi)).length,
    }
  })
}

export function EDA() {
  const [feature,   setFeature]   = useState('price')
  const [xFeat,     setXFeat]     = useState('size')
  const [yFeat,     setYFeat]     = useState('price')
  const [showOutliers, setShowOutliers] = useState(true)

  const features = ['price', 'size', 'beds', 'age']
  const featureLabels = { price: 'Price ($K)', size: 'Size (sqft)', beds: 'Bedrooms', age: 'Age (yrs)' }

  const displayData = useMemo(() =>
    showOutliers ? RAW_DATA : RAW_DATA.filter(d => !d.isOutlier),
    [showOutliers]
  )

  const histData = useMemo(() =>
    histogram(displayData.map(d => d[feature])),
    [displayData, feature]
  )

  const scatterData = useMemo(() =>
    displayData.map(d => ({ x: d[xFeat], y: d[yFeat], isOutlier: d.isOutlier })),
    [displayData, xFeat, yFeat]
  )

  const corr = useMemo(() =>
    pearson(displayData.map(d => d[xFeat]), displayData.map(d => d[yFeat])),
    [displayData, xFeat, yFeat]
  )

  // Summary stats
  const vals = displayData.map(d => d[feature]).sort((a, b) => a - b)
  const mean = (vals.reduce((a, v) => a + v, 0) / vals.length).toFixed(1)
  const median = vals.length % 2 === 0
    ? ((vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2).toFixed(1)
    : vals[Math.floor(vals.length / 2)].toFixed(1)
  const std = Math.sqrt(vals.reduce((a, v) => a + (v - mean) ** 2, 0) / vals.length).toFixed(1)

  // Correlation matrix colours
  const corrMatrix = useMemo(() => {
    const fs = features
    return fs.map(f1 => fs.map(f2 =>
      f1 === f2 ? 1 : pearson(displayData.map(d => d[f1]), displayData.map(d => d[f2]))
    ))
  }, [displayData])

  const corrColor = v => {
    const abs = Math.abs(v)
    if (abs > 0.7) return v > 0 ? '#16a34a' : '#dc2626'
    if (abs > 0.4) return v > 0 ? '#65a30d' : '#ea580c'
    return '#6b7280'
  }
  const corrBg = v => {
    const abs = Math.abs(v)
    if (abs > 0.7) return v > 0 ? '#dcfce7' : '#fee2e2'
    if (abs > 0.4) return v > 0 ? '#ecfccb' : '#ffedd5'
    return '#f3f4f6'
  }

  return (
    <div>
      {/* ELI5 */}
      <ELI5Toggle>
        Before building any model, a data scientist asks: "What does my data actually look like?" EDA is like
        checking your ingredients before cooking. Is anything missing? Is there a weird outlier? Do features
        correlate with what you're trying to predict? 🔍🍳
      </ELI5Toggle>

      <Annotation>
        <strong>Rule of thumb:</strong> Spend 80% of your time on EDA and data preparation. A bad model on clean data
        beats a great model on messy data — every time.
      </Annotation>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mt-4 mb-5 items-center">
        <button
          onClick={() => setShowOutliers(!showOutliers)}
          className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
            showOutliers
              ? 'bg-red-100 border-red-300 text-red-700'
              : 'bg-gray-100 border-gray-300 text-gray-600'
          }`}
        >
          {showOutliers ? '👁️ Outliers VISIBLE' : '🙈 Outliers HIDDEN'}
        </button>
        <span className="text-xs text-gray-400">n = {displayData.length} records</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Distribution histogram */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            📊 Distribution — {featureLabels[feature]}
          </p>
          <div className="flex gap-2 flex-wrap mb-3">
            {features.map(f => (
              <button
                key={f}
                onClick={() => setFeature(f)}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition-all ${
                  feature === f
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-purple-100'
                }`}
              >
                {featureLabels[f]}
              </button>
            ))}
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histData} margin={{ top: 5, right: 10, bottom: 30, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="range" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" />
                <YAxis tick={{ fontSize: 10 }} label={{ value: 'Count', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="rgba(108,71,255,.65)" radius={[4, 4, 0, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-2 mt-3">
            <MetricCard value={mean}   label="Mean"   />
            <MetricCard value={median} label="Median" color="teal" />
            <MetricCard value={std}    label="Std Dev" color="gold" />
          </div>
        </div>

        {/* Scatter plot */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            🔗 Correlation — {featureLabels[xFeat]} vs {featureLabels[yFeat]}
          </p>
          <div className="flex gap-2 mb-1 flex-wrap">
            <div>
              <span className="text-xs text-gray-400 mr-1">X:</span>
              {features.filter(f => f !== yFeat).map(f => (
                <button key={f} onClick={() => setXFeat(f)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold mr-1 transition-all ${xFeat === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-blue-100'}`}>
                  {featureLabels[f]}
                </button>
              ))}
            </div>
            <div>
              <span className="text-xs text-gray-400 mr-1">Y:</span>
              {features.filter(f => f !== xFeat).map(f => (
                <button key={f} onClick={() => setYFeat(f)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold mr-1 transition-all ${yFeat === f ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-teal-100'}`}>
                  {featureLabels[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="x" name={featureLabels[xFeat]} tick={{ fontSize: 10 }} label={{ value: featureLabels[xFeat], position: 'insideBottom', offset: -2, fontSize: 10 }} />
                <YAxis dataKey="y" name={featureLabels[yFeat]} tick={{ fontSize: 10 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={scatterData} name="Houses">
                  {scatterData.map((d, i) => (
                    <Cell key={i} fill={d.isOutlier ? '#ef4444' : 'rgba(108,71,255,.5)'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <div className="bg-gray-50 rounded-xl px-3 py-2 flex items-center gap-2">
              <span className="text-xs text-gray-500">Correlation (r):</span>
              <span className="font-bold text-sm" style={{ color: corrColor(corr) }}>{corr}</span>
              <span className="text-xs text-gray-400">
                {Math.abs(corr) > 0.7 ? '(Strong)' : Math.abs(corr) > 0.4 ? '(Moderate)' : '(Weak)'}
              </span>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" />Outlier</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500 inline-block" />Normal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Correlation matrix */}
      <div className="mt-6">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">🌡️ Correlation Matrix — all features</p>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse">
            <thead>
              <tr>
                <th className="p-2" />
                {features.map(f => <th key={f} className="p-2 text-gray-500 font-semibold">{featureLabels[f]}</th>)}
              </tr>
            </thead>
            <tbody>
              {features.map((f1, i) => (
                <tr key={f1}>
                  <td className="p-2 text-gray-500 font-semibold pr-3">{featureLabels[f1]}</td>
                  {features.map((f2, j) => (
                    <td key={f2} className="p-2 text-center rounded font-bold"
                      style={{ background: corrBg(corrMatrix[i][j]), color: corrColor(corrMatrix[i][j]), minWidth: 60 }}>
                      {corrMatrix[i][j].toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          🟢 Strong positive correlation · 🔴 Strong negative correlation · ⚫ Weak/no correlation
        </p>
      </div>

      {/* Deep dive explanations */}
      <ExpandableMetrics label="What is Mean, Median, Std Dev, and Correlation — in detail?">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

          <MetricExplainer
            title="Mean — the average"
            badge="Mean (μ)"
            badgeColor="purple"
            formula="mean = Σxᵢ / n"
            plain="The 'expected' value — sum everything, divide by count. But beware: a single huge outlier can shift the mean dramatically. Use median when data has outliers."
            example="Salaries [50K, 55K, 60K, 65K, 500K] → mean = $146K (skewed by outlier!) vs median = $60K (representative). Always check both."
            goodBad={[
              { type: 'good',    label: '✅ Good for symmetric distributions' },
              { type: 'bad',     label: '❌ Sensitive to outliers' },
            ]}
          />

          <MetricExplainer
            title="Median — the middle value"
            badge="Median"
            badgeColor="teal"
            formula="Sort data, pick middle value (or average of 2 middle if even count)"
            plain="The value that splits data into 50%-50% halves. Robust to outliers — a crazy-high value doesn't shift it. In housing/salary data, median is almost always preferred over mean for this reason."
            example="Same salaries as above: median = $60K. This is what most real data scientists report for income/price data."
            goodBad={[
              { type: 'good',    label: '✅ Robust to outliers' },
              { type: 'good',    label: '✅ Better for skewed data' },
            ]}
          />

          <MetricExplainer
            title="Standard Deviation — spread around the mean"
            badge="Std Dev (σ)"
            badgeColor="amber"
            formula={"σ = √( Σ(xᵢ − μ)² / n )\n\nVariance = σ² (before square root)"}
            plain="How SPREAD OUT the values are. Small std dev = tightly clustered around mean. Large std dev = values vary widely. In a normal distribution, 68% of values fall within ±1σ, 95% within ±2σ, 99.7% within ±3σ."
            example="Class A test scores [80, 82, 81, 79, 83] → std=1.5 (consistent). Class B [40, 100, 60, 90, 50] → std=24 (all over the place). Mean is same (70-ish) but story is different!"
            goodBad={[
              { type: 'good',    label: '✅ Use to detect outliers (>3σ from mean)' },
              { type: 'neutral', label: '💡 Variance = σ² (same info, different units)' },
            ]}
          />

          <MetricExplainer
            title="Pearson Correlation (r) — linear relationship strength"
            badge="Correlation (r)"
            badgeColor="red"
            formula={"r = Σ(xᵢ-x̄)(yᵢ-ȳ) / √(Σ(xᵢ-x̄)² × Σ(yᵢ-ȳ)²)\n\nRange: −1 to +1"}
            plain="Measures how strongly two variables move together linearly. +1 = perfect positive (X up → Y up), −1 = perfect negative (X up → Y down), 0 = no linear relationship. CRITICAL: correlation ≠ causation! Ice cream sales and drowning deaths correlate (both happen in summer) — neither causes the other."
            example="r=0.95 between size & price → strong positive (bigger house → higher price). r=−0.8 between age & value → strong negative (older → cheaper). r=0.1 → essentially unrelated."
            goodBad={[
              { type: 'good',    label: '✅ |r| > 0.7 = strong relationship' },
              { type: 'bad',     label: '❌ |r| < 0.3 = weak, don\'t rely on it' },
              { type: 'bad',     label: '❌ Correlation ≠ causation!' },
              { type: 'neutral', label: '💡 Spearman correlation for monotonic, non-linear' },
            ]}
          />
        </div>
      </ExpandableMetrics>
    </div>
  )
}
