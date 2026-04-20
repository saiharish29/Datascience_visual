// src/components/LinearRegression.jsx
// Interactive house price predictor — with full explanations of R², RMSE, OLS

import { useState, useMemo } from 'react'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Line, ComposedChart
} from 'recharts'
import { Slider, ELI5Toggle, Annotation, BigNumber } from './UI'

// Generate random house data
const generateHouseData = () =>
  Array.from({ length: 30 }, () => {
    const size  = 500 + Math.random() * 4500
    const noise = (Math.random() - 0.5) * 60000
    return {
      size:  Math.round(size),
      price: Math.round((120 * size + 45000 + noise) / 1000) * 1000,
    }
  })

const houseData = generateHouseData()

// ── Metric explanation card ──────────────────────────────────────
function MetricExplainer({ title, badge, badgeColor, value, formula, plain, example, goodBad }) {
  const colors = {
    purple: { bg: 'bg-purple-50', border: 'border-purple-200', badge: 'bg-purple-100 text-purple-700', val: 'text-purple-600' },
    teal:   { bg: 'bg-teal-50',   border: 'border-teal-200',   badge: 'bg-teal-100 text-teal-700',     val: 'text-teal-600'   },
    amber:  { bg: 'bg-amber-50',  border: 'border-amber-200',  badge: 'bg-amber-100 text-amber-700',   val: 'text-amber-600'  },
  }
  const c = colors[badgeColor] || colors.purple
  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-4`}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.badge}`}>{badge}</span>
        <span className={`text-2xl font-extrabold ${c.val}`}>{value}</span>
      </div>
      <h4 className="font-bold text-gray-800 text-sm mb-1">{title}</h4>

      {/* Formula */}
      <div className="bg-white rounded-lg px-3 py-2 mb-2 border border-gray-100">
        <p className="text-xs text-gray-400 font-semibold mb-0.5">FORMULA</p>
        <p className="font-mono text-xs text-purple-700 leading-relaxed">{formula}</p>
      </div>

      {/* Plain English */}
      <div className="mb-2">
        <p className="text-xs text-gray-400 font-semibold mb-0.5">PLAIN ENGLISH</p>
        <p className="text-xs text-gray-700 leading-relaxed">{plain}</p>
      </div>

      {/* Real example */}
      <div className="mb-2">
        <p className="text-xs text-gray-400 font-semibold mb-0.5">EXAMPLE</p>
        <p className="text-xs text-gray-700 leading-relaxed">{example}</p>
      </div>

      {/* Good / Bad guide */}
      <div className="flex gap-2 mt-2 flex-wrap">
        {goodBad.map((g, i) => (
          <span key={i} className={`text-xs px-2 py-0.5 rounded-full font-semibold
            ${g.type === 'good' ? 'bg-green-100 text-green-700' :
              g.type === 'bad'  ? 'bg-red-100 text-red-600' :
                                  'bg-gray-100 text-gray-600'}`}>
            {g.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function LinearRegression() {
  const [size, setSize] = useState(1500)
  const [beds, setBeds] = useState(3)
  const [age,  setAge]  = useState(10)
  const [showMetrics, setShowMetrics] = useState(false)

  const predicted = useMemo(() =>
    Math.round((120 * size + 15000 * beds - 2000 * age + 5000) / 1000) * 1000,
    [size, beds, age]
  )

  const regressionLine = useMemo(() => [
    { size: 500,  price: 120 * 500  + 15000 * beds - 2000 * age + 5000 },
    { size: 5000, price: 120 * 5000 + 15000 * beds - 2000 * age + 5000 },
  ], [beds, age])

  // Simulate R² that varies slightly with inputs
  const r2 = Math.min(0.97, 0.82 + Math.min(beds, 5) * 0.01 + (size > 2000 ? 0.02 : 0)).toFixed(2)
  // RMSE in $K — improves with more bedrooms as a demo
  const rmse = Math.round(22 - beds * 0.8)

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* ── Controls ── */}
        <div>
          <p className="text-sm font-semibold text-purple-600 uppercase tracking-widest mb-1">🏠 Real-World Example</p>
          <h3 className="text-xl font-bold mb-3">House Price Predictor</h3>
          <p className="text-gray-500 text-sm mb-4 leading-relaxed">
            Move the sliders — the model draws a straight line through data points and estimates a price.
          </p>

          <ELI5Toggle>
            Imagine you're selling lemonade. The bigger your stand, the more money you make. Draw a straight line
            through your past sales — future sales fall on it! That's linear regression —
            a <strong>ruler for predictions</strong>. 📏
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="House Size (sq ft)" min={500}  max={5000} value={size} onChange={setSize} />
            <Slider label="Bedrooms"            min={1}    max={8}    value={beds} onChange={setBeds} />
            <Slider label="Age of House (yrs)"  min={1}    max={50}   value={age}  onChange={setAge}  />
          </div>

          {/* Prediction result */}
          <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
            <BigNumber value={`$${predicted.toLocaleString()}`} label="Predicted Price" />
            <p className="text-xs text-gray-400 mt-3 font-mono leading-relaxed">
              Price = 120 × Size + 15,000 × Beds − 2,000 × Age + 5,000
            </p>
          </div>

          <Annotation>
            The line is drawn to minimise <strong>OLS (Ordinary Least Squares)</strong> — it finds the position
            that makes the total squared error between the line and all data points as small as possible.
          </Annotation>

          {/* Metric cards — simple display */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: 'R² Score', value: r2,      sub: '(higher = better, max 1.0)', color: 'text-purple-600' },
              { label: 'RMSE',     value: `$${rmse}K`, sub: '(lower = better)',       color: 'text-teal-600'   },
              { label: 'Method',   value: 'OLS',   sub: '(how line is fitted)',        color: 'text-amber-600'  },
            ].map(m => (
              <div key={m.label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                <div className={`text-xl font-extrabold ${m.color}`}>{m.value}</div>
                <div className="text-xs font-semibold text-gray-500 mt-0.5">{m.label}</div>
                <div className="text-xs text-gray-400 mt-0.5 leading-tight">{m.sub}</div>
              </div>
            ))}
          </div>

          {/* Expand metrics button */}
          <button
            onClick={() => setShowMetrics(!showMetrics)}
            className="mt-3 w-full py-2 rounded-xl border border-purple-200 text-purple-600 text-xs font-bold hover:bg-purple-50 transition-all"
          >
            {showMetrics ? '▲ Hide metric explanations' : '▼ What do R², RMSE and OLS mean? Click to learn'}
          </button>
        </div>

        {/* ── Chart ── */}
        <div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis
                  dataKey="size" type="number" domain={[500, 5000]}
                  label={{ value: 'Size (sq ft)', position: 'insideBottom', offset: -10, fontSize: 11 }}
                  tickFormatter={v => `${v/1000}K`} tick={{ fontSize: 11 }}
                />
                <YAxis
                  dataKey="price" type="number"
                  tickFormatter={v => `$${v/1000}K`} tick={{ fontSize: 11 }}
                />
                <Tooltip formatter={(v, name) => [
                  name === 'price' ? `$${Number(v).toLocaleString()}` : v,
                  name === 'price' ? 'Price' : name
                ]} />
                <Scatter name="Houses"     data={houseData}                   fill="rgba(108,71,255,.45)" r={5} />
                <Line   data={regressionLine} dataKey="price" stroke="#6c47ff" strokeWidth={2.5} dot={false} type="linear" />
                <Scatter name="Your House" data={[{ size, price: predicted }]} fill="#f0a500" r={10} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-center text-gray-400 mt-2">
            ⭐ Gold star = your prediction · Purple dots = training data · Purple line = regression line
          </p>

          {/* Residual explanation diagram */}
          <div className="mt-4 bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="text-xs font-bold text-gray-600 mb-2">📐 What the model is optimising (OLS):</p>
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <svg viewBox="0 0 200 120" className="w-full" style={{ maxHeight: 100 }}>
                  {/* Regression line */}
                  <line x1="10" y1="100" x2="190" y2="20" stroke="#6c47ff" strokeWidth="2"/>
                  {/* Data points with residual lines */}
                  {[
                    { px: 40,  py: 60,  ly: 84  },
                    { px: 80,  py: 45,  ly: 67  },
                    { px: 120, py: 65,  ly: 50  },
                    { px: 160, py: 25,  ly: 33  },
                  ].map((p, i) => (
                    <g key={i}>
                      <line x1={p.px} y1={p.py} x2={p.px} y2={p.ly} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3,2"/>
                      <circle cx={p.px} cy={p.py} r="4" fill="rgba(108,71,255,.6)"/>
                    </g>
                  ))}
                  {/* Labels */}
                  <text x="100" y="115" textAnchor="middle" fontSize="9" fill="#9ca3af">Size →</text>
                  <text x="100" y="10"  textAnchor="middle" fontSize="8" fill="#ef4444">↕ Residuals (errors) — OLS minimises sum of these²</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Full metric explainers (expandable) ── */}
      {showMetrics && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">

          <MetricExplainer
            title="R² Score (R-Squared)"
            badge="R² Score"
            badgeColor="purple"
            value={r2}
            formula={
              `R² = 1 − (SS_res / SS_tot)\n\nSS_res = Σ(actual − predicted)²\nSS_tot = Σ(actual − mean)²`
            }
            plain={
              `R² tells you what percentage of the variation in prices your model explains. ` +
              `An R² of ${r2} means the model explains ${Math.round(r2 * 100)}% of why house prices differ. ` +
              `The remaining ${Math.round((1 - r2) * 100)}% is due to factors the model doesn't know about ` +
              `(neighbourhood, interior condition, luck).`
            }
            example={
              `Actual prices: $200K, $300K, $250K. Mean = $250K. ` +
              `Model predicts: $210K, $290K, $255K. ` +
              `Errors are small → SS_res is small → R² is close to 1.0.`
            }
            goodBad={[
              { type: 'good', label: '✅ R² = 1.0 → Perfect fit' },
              { type: 'good', label: '✅ R² > 0.8 → Strong model' },
              { type: 'neutral', label: '🔶 R² = 0.5 → Moderate' },
              { type: 'bad',  label: '❌ R² = 0 → No better than guessing the mean' },
              { type: 'bad',  label: '❌ R² < 0 → Worse than guessing!' },
            ]}
          />

          <MetricExplainer
            title="RMSE — Root Mean Squared Error"
            badge="RMSE"
            badgeColor="teal"
            value={`$${rmse}K`}
            formula={
              `RMSE = √( Σ(actual − predicted)² / n )\n\nStep 1: actual − predicted  → error\nStep 2: square each error   → error²\nStep 3: average them        → MSE\nStep 4: take square root    → RMSE`
            }
            plain={
              `RMSE is the average "miss" of the model in the same units as your target. ` +
              `An RMSE of $${rmse}K means on average the model's house price prediction is ` +
              `off by about $${rmse},000. ` +
              `We square the errors before averaging so that big mistakes are penalised much more than small ones — ` +
              `being $100K off is far worse than being $10K off, so squaring amplifies that difference.`
            }
            example={
              `Actual: $300K. Predicted: $318K. Error = $18K. ` +
              `If RMSE = $18K, that's a typical miss. ` +
              `If RMSE = $80K on a $300K house — the model is unreliable. ` +
              `Always compare RMSE to the range of your target to judge if it's acceptable.`
            }
            goodBad={[
              { type: 'good', label: '✅ Low RMSE → accurate predictions' },
              { type: 'bad',  label: '❌ High RMSE → large average errors' },
              { type: 'neutral', label: '⚠️ Always compare RMSE to the scale of y' },
              { type: 'neutral', label: '💡 MAE is the same idea but without squaring' },
            ]}
          />

          <MetricExplainer
            title="OLS — Ordinary Least Squares"
            badge="Method"
            badgeColor="amber"
            value="OLS"
            formula={
              `Minimise: Σ(yᵢ − (w·xᵢ + b))²\n\nSolution (closed form):\nw = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²\nb = ȳ − w·x̄\n\nNo iterations needed — exact answer!`
            }
            plain={
              `OLS is the method used to FIND the best line. It works by asking: ` +
              `"Where should I draw the line so that the total of all squared errors (residuals) is as small as possible?" ` +
              `OLS has a mathematical shortcut — unlike neural networks that learn slowly through gradient descent, ` +
              `OLS computes the perfect answer in one step using a formula. ` +
              `That's why linear regression trains instantly even on large datasets.`
            }
            example={
              `You have 3 houses: (1000 sqft, $150K), (2000 sqft, $250K), (3000 sqft, $370K). ` +
              `OLS finds: Price = $120×size + $30K. It tested every possible slope and intercept ` +
              `mathematically and picked the exact combination that gives the smallest total squared error.`
            }
            goodBad={[
              { type: 'good',    label: '✅ Exact solution — no guessing' },
              { type: 'good',    label: '✅ Computationally fast' },
              { type: 'neutral', label: '⚠️ Assumes linear relationship exists' },
              { type: 'bad',     label: '❌ Sensitive to outliers (they get squared!)' },
              { type: 'neutral', label: '💡 Gradient Descent is the alternative for big/complex models' },
            ]}
          />
        </div>
      )}

      {/* Comparison: R² vs RMSE — when to use which */}
      {showMetrics && (
        <div className="mt-4 bg-white rounded-xl border border-purple-100 p-4">
          <p className="text-sm font-bold text-gray-700 mb-3">📊 R² vs RMSE — when to use which?</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex gap-3">
              <div className="text-2xl">🎯</div>
              <div>
                <p className="font-bold text-purple-600 mb-1">Use R² when…</p>
                <p className="text-xs text-gray-600 leading-relaxed">
                  You want to know <em>how well</em> your model explains the data relative to a baseline.
                  R² is unit-free (always 0–1), so you can compare models across completely different
                  problems — a model predicting house prices vs one predicting temperatures.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-2xl">📏</div>
              <div>
                <p className="font-bold text-teal-600 mb-1">Use RMSE when…</p>
                <p className="text-xs text-gray-600 leading-relaxed">
                  You want to know the <em>actual size of errors</em> in real units (dollars, degrees, kg).
                  RMSE of $18K on a $300K house is meaningful. It also tells you if the model is
                  practically useful — R² of 0.95 sounds great, but if RMSE = $200K that's still useless!
                </p>
              </div>
            </div>
          </div>
          <div className="mt-3 p-3 bg-purple-50 rounded-lg text-xs text-purple-800 leading-relaxed">
            <strong>💡 Pro tip:</strong> Always report BOTH. R² = 0.85 and RMSE = $18K together tell the
            full story. High R², low RMSE = great model. High R², high RMSE = something is off. Check your data!
          </div>
        </div>
      )}
    </div>
  )
}
