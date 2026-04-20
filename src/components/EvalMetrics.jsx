// src/components/EvalMetrics.jsx
// ROC Curve, Precision-Recall, F1 Score — fully explained with axis labels,
// AUC interpretation, real-world scenario, and beginner storytelling

import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'
import { ELI5Toggle, Annotation, MetricCard, Slider } from './UI'

// Simulate 200 patient screening results
// 100 actually sick (actual=1), 100 healthy (actual=0)
const SAMPLES = [
  ...Array.from({ length: 100 }, () => ({
    prob: Math.min(0.99, Math.max(0.01, 0.65 + 0.3 * Math.random() - 0.1 * Math.random())),
    actual: 1,
  })),
  ...Array.from({ length: 100 }, () => ({
    prob: Math.min(0.99, Math.max(0.01, 0.12 + 0.38 * Math.random())),
    actual: 0,
  })),
]

function buildROC(samples) {
  const thresholds = Array.from({ length: 101 }, (_, i) => i / 100)
  return thresholds.map(t => {
    const tp  = samples.filter(s => s.prob >= t && s.actual === 1).length
    const fp  = samples.filter(s => s.prob >= t && s.actual === 0).length
    const fn  = samples.filter(s => s.prob <  t && s.actual === 1).length
    const tn  = samples.filter(s => s.prob <  t && s.actual === 0).length
    const tpr = tp / (tp + fn) || 0
    const fpr = fp / (fp + tn) || 0
    return { fpr: +fpr.toFixed(3), tpr: +tpr.toFixed(3), threshold: t }
  }).sort((a, b) => a.fpr - b.fpr)
}

function buildPR(samples) {
  return Array.from({ length: 101 }, (_, i) => {
    const t    = i / 100
    const tp   = samples.filter(s => s.prob >= t && s.actual === 1).length
    const fp   = samples.filter(s => s.prob >= t && s.actual === 0).length
    const fn   = samples.filter(s => s.prob <  t && s.actual === 1).length
    const prec = tp / (tp + fp) || 0
    const rec  = tp / (tp + fn) || 0
    return { recall: +rec.toFixed(3), precision: +prec.toFixed(3), threshold: t }
  })
}

const rocData = buildROC(SAMPLES)
const prData  = buildPR(SAMPLES)

function auc(points, xKey, yKey) {
  const sorted = [...points].sort((a, b) => a[xKey] - b[xKey])
  let area = 0
  for (let i = 1; i < sorted.length; i++)
    area += (sorted[i][xKey] - sorted[i-1][xKey]) * (sorted[i][yKey] + sorted[i-1][yKey]) / 2
  return area.toFixed(3)
}

const AUC = auc(rocData, 'fpr', 'tpr')

// AUC interpretation helper
function aucLabel(v) {
  const n = parseFloat(v)
  if (n >= 0.95) return { text: 'Outstanding 🏆', color: '#16a34a', bg: '#dcfce7' }
  if (n >= 0.90) return { text: 'Excellent ✅',   color: '#16a34a', bg: '#dcfce7' }
  if (n >= 0.80) return { text: 'Good 👍',         color: '#65a30d', bg: '#ecfccb' }
  if (n >= 0.70) return { text: 'Fair 🤔',          color: '#d97706', bg: '#fef9c3' }
  if (n >= 0.60) return { text: 'Poor ⚠️',          color: '#ea580c', bg: '#ffedd5' }
  return { text: 'Useless ❌', color: '#dc2626', bg: '#fee2e2' }
}

export function EvalMetrics() {
  const [threshold, setThreshold] = useState(50)
  const t = threshold / 100
  const aucInfo = aucLabel(AUC)

  const { tp, fp, fn, tn, precision, recall, f1, accuracy } = useMemo(() => {
    const tp_ = SAMPLES.filter(s => s.prob >= t && s.actual === 1).length
    const fp_ = SAMPLES.filter(s => s.prob >= t && s.actual === 0).length
    const fn_ = SAMPLES.filter(s => s.prob <  t && s.actual === 1).length
    const tn_ = SAMPLES.filter(s => s.prob <  t && s.actual === 0).length
    const prec = tp_ / (tp_ + fp_) || 0
    const rec  = tp_ / (tp_ + fn_) || 0
    const f1_  = prec + rec === 0 ? 0 : 2 * prec * rec / (prec + rec)
    return { tp: tp_, fp: fp_, fn: fn_, tn: tn_,
             precision: prec, recall: rec, f1: f1_,
             accuracy: (tp_ + tn_) / SAMPLES.length }
  }, [threshold])

  const rocPoint = rocData.reduce((best, p) =>
    Math.abs(p.threshold - t) < Math.abs(best.threshold - t) ? p : best)

  const fmt = v => (v * 100).toFixed(1) + '%'

  return (
    <div>
      {/* ── Real-world scenario ── */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">🏥 Real-World Scenario</p>
        <p className="text-sm text-blue-900 leading-relaxed">
          You built a cancer screening model. It scores each patient 0–100%.<br />
          The <strong>threshold</strong> is the cutoff: patients above it are flagged for follow-up.
        </p>
        <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
          <div className="bg-white rounded-lg p-2 border border-blue-100">
            <div className="font-bold text-red-600 mb-1">Low threshold (e.g. 20%)</div>
            <div className="text-gray-600">✅ Catches almost all cancer cases</div>
            <div className="text-gray-600">❌ Many healthy people get unnecessary tests (false alarms)</div>
          </div>
          <div className="bg-white rounded-lg p-2 border border-blue-100">
            <div className="font-bold text-green-600 mb-1">High threshold (e.g. 80%)</div>
            <div className="text-gray-600">✅ Very few false alarms</div>
            <div className="text-gray-600">❌ Misses some real cancer cases</div>
          </div>
        </div>
        <p className="text-xs text-blue-700 mt-2 font-medium">
          The ROC curve shows this tradeoff at EVERY possible threshold simultaneously.
        </p>
      </div>

      {/* ── ELI5 ── */}
      <ELI5Toggle>
        Imagine a smoke alarm. Turn the sensitivity UP → it goes off for burnt toast (lots of false alarms).
        Turn it DOWN → it might miss a real fire (misses real cases). The ROC curve is a map of ALL possible
        sensitivity settings and their tradeoffs. AUC is the "overall quality" score — 1.0 = perfect alarm, 0.5 = broken alarm that fires randomly! 🔥
      </ELI5Toggle>

      <Annotation>
        <strong>Why not just use accuracy?</strong> If 95% of patients are healthy, a model that always says
        "healthy" gets 95% accuracy — but catches ZERO cancer cases. ROC-AUC sees through this illusion.
      </Annotation>

      {/* ── Threshold slider ── */}
      <div className="mt-4">
        <Slider
          label={`Threshold — flag as POSITIVE if model score ≥ ${fmt(t)}`}
          min={1} max={99} value={threshold} onChange={setThreshold}
        />
        <div className="flex justify-between text-xs text-gray-400 -mt-2 mb-4 px-1">
          <span>← More lenient (catch more, more false alarms)</span>
          <span>More strict (fewer false alarms, miss more) →</span>
        </div>
      </div>

      {/* ── Confusion Matrix + Metrics ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          {/* Confusion matrix with plain-English labels */}
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Confusion Matrix at threshold {fmt(t)}
          </p>
          <div className="overflow-x-auto">
            <table className="text-xs border-collapse w-full max-w-sm">
              <thead>
                <tr>
                  <th className="p-1" />
                  <th className="p-2 text-center text-gray-400 font-semibold">
                    Model says: SICK<br/><span className="font-normal text-gray-300">(Predicted Positive)</span>
                  </th>
                  <th className="p-2 text-center text-gray-400 font-semibold">
                    Model says: HEALTHY<br/><span className="font-normal text-gray-300">(Predicted Negative)</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 text-right text-gray-400 font-semibold text-xs">
                    Actually SICK<br/><span className="font-normal text-gray-300">(Real Positive)</span>
                  </td>
                  <td className="p-2 text-center bg-green-100 text-green-800 font-bold rounded-l">
                    <div className="text-lg">{tp}</div>
                    <div className="font-normal text-green-600">True Positive ✅</div>
                    <div className="font-normal text-gray-500 text-xs">Correctly caught!</div>
                  </td>
                  <td className="p-2 text-center bg-red-100 text-red-700 font-bold rounded-r">
                    <div className="text-lg">{fn}</div>
                    <div className="font-normal text-red-500">False Negative ❌</div>
                    <div className="font-normal text-gray-500 text-xs">Missed! Dangerous.</div>
                  </td>
                </tr>
                <tr>
                  <td className="p-2 text-right text-gray-400 font-semibold text-xs">
                    Actually HEALTHY<br/><span className="font-normal text-gray-300">(Real Negative)</span>
                  </td>
                  <td className="p-2 text-center bg-orange-100 text-orange-700 font-bold rounded-l">
                    <div className="text-lg">{fp}</div>
                    <div className="font-normal text-orange-500">False Positive ⚠️</div>
                    <div className="font-normal text-gray-500 text-xs">False alarm.</div>
                  </td>
                  <td className="p-2 text-center bg-green-100 text-green-800 font-bold rounded-r">
                    <div className="text-lg">{tn}</div>
                    <div className="font-normal text-green-600">True Negative ✅</div>
                    <div className="font-normal text-gray-500 text-xs">Correctly cleared!</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Metrics with formulas */}
          <div className="mt-3 space-y-2">
            {[
              { label: 'Precision',  value: fmt(precision), formula: 'TP / (TP + FP)',  desc: 'Of all flagged patients, how many are actually sick?',       color: 'text-purple-600' },
              { label: 'Recall',     value: fmt(recall),    formula: 'TP / (TP + FN)',  desc: 'Of all actually sick patients, how many did we catch?',       color: 'text-teal-600'   },
              { label: 'F1 Score',   value: fmt(f1),        formula: '2×P×R / (P+R)',   desc: 'Harmonic mean of Precision & Recall. Best single metric for imbalanced data.', color: 'text-yellow-600' },
              { label: 'Accuracy',   value: fmt(accuracy),  formula: '(TP+TN) / Total', desc: 'Overall correct. Misleading when classes are unbalanced!',     color: 'text-gray-500'   },
            ].map(m => (
              <div key={m.label} className="flex items-start gap-3 p-2 bg-gray-50 rounded-lg">
                <div className={`text-base font-extrabold min-w-14 ${m.color}`}>{m.value}</div>
                <div>
                  <div className="text-xs font-bold text-gray-700">{m.label}
                    <code className="ml-2 text-purple-600 bg-purple-50 px-1 rounded font-mono text-xs">{m.formula}</code>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{m.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── ROC Chart with full explanation ── */}
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">ROC Curve</p>
            <span className="text-xs font-bold px-2 py-0.5 rounded"
              style={{ background: aucInfo.bg, color: aucInfo.color }}>
              AUC = {AUC} — {aucInfo.text}
            </span>
          </div>

          {/* Axis explanations */}
          <div className="flex gap-3 text-xs mb-2 flex-wrap">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
              <span className="text-gray-500"><strong>X-axis (FPR):</strong> % of healthy flagged as sick (false alarms)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
              <span className="text-gray-500"><strong>Y-axis (TPR):</strong> % of sick correctly caught</span>
            </div>
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rocData} margin={{ top: 5, right: 15, bottom: 25, left: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="fpr" domain={[0, 1]} tickFormatter={v => v.toFixed(1)}
                  label={{ value: '← False Positive Rate (false alarms) →', position: 'insideBottom', offset: -15, fontSize: 9 }}
                  tick={{ fontSize: 9 }} />
                <YAxis domain={[0, 1]} tickFormatter={v => v.toFixed(1)}
                  label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fontSize: 9 }}
                  tick={{ fontSize: 9 }} />
                <Tooltip formatter={(v, name) => [v.toFixed(3), name === 'tpr' ? 'True Positive Rate' : name]} />
                {/* Random guess diagonal */}
                <Line data={[{fpr:0,tpr:0},{fpr:1,tpr:1}]} dataKey="tpr"
                  stroke="rgba(156,163,175,.5)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} name="Random guess" />
                {/* Model ROC */}
                <Line dataKey="tpr" stroke="#6c47ff" strokeWidth={2.5} dot={false} name="Model ROC" />
                {/* Current threshold marker */}
                <ReferenceLine x={rocPoint.fpr} stroke="#f0a500" strokeWidth={1.5} strokeDasharray="3 3"
                  label={{ value: `Threshold ${fmt(t)}`, position: 'top', fontSize: 9, fill: '#f0a500' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* AUC interpretation table */}
          <div className="mt-3">
            <p className="text-xs font-bold text-gray-500 mb-2">AUC score interpretation:</p>
            <div className="grid grid-cols-3 gap-1 text-xs">
              {[
                { range: '0.95 – 1.0', label: 'Outstanding', bg: '#dcfce7', color: '#15803d' },
                { range: '0.90 – 0.95', label: 'Excellent',  bg: '#d1fae5', color: '#15803d' },
                { range: '0.80 – 0.90', label: 'Good',       bg: '#ecfccb', color: '#3f6212' },
                { range: '0.70 – 0.80', label: 'Fair',       bg: '#fef9c3', color: '#a16207' },
                { range: '0.60 – 0.70', label: 'Poor',       bg: '#ffedd5', color: '#c2410c' },
                { range: '0.50 – 0.60', label: 'Useless',    bg: '#fee2e2', color: '#b91c1c' },
              ].map(row => (
                <div key={row.range} className="p-1.5 rounded text-center"
                  style={{ background: row.bg, color: row.color }}>
                  <div className="font-bold text-xs">{row.label}</div>
                  <div className="font-normal text-xs opacity-75">{row.range}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">
              Our model: AUC = {AUC} → {aucInfo.text} · Diagonal line = random guessing (AUC = 0.5)
            </p>
          </div>
        </div>
      </div>

      {/* ── Precision-Recall curve ── */}
      <div className="border-t border-purple-50 pt-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
          Precision-Recall Curve
        </p>
        <p className="text-xs text-gray-500 mb-3 leading-relaxed">
          <strong>Use this instead of ROC when your data is very imbalanced</strong> (e.g. 1% fraud, 99% normal).
          Moving right catches more sick patients (↑ Recall) but also flags more healthy ones (↓ Precision).
          Current point: Recall = {fmt(recall)}, Precision = {fmt(precision)}
        </p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={prData} margin={{ top: 5, right: 15, bottom: 20, left: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
              <XAxis dataKey="recall" domain={[0, 1]} tickFormatter={v => v.toFixed(1)}
                label={{ value: 'Recall (% of sick patients caught)', position: 'insideBottom', offset: -12, fontSize: 9 }}
                tick={{ fontSize: 9 }} />
              <YAxis domain={[0, 1]} tickFormatter={v => v.toFixed(1)}
                label={{ value: 'Precision', angle: -90, position: 'insideLeft', fontSize: 9 }}
                tick={{ fontSize: 9 }} />
              <Tooltip formatter={(v) => [(v * 100).toFixed(1) + '%', 'Precision']} />
              <Line dataKey="precision" stroke="#00c6ae" strokeWidth={2.5} dot={false} name="Precision" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
