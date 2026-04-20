// src/components/LogisticRegression.jsx
// Spam detector with full sigmoid + metrics explanations

import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer
} from 'recharts'
import {
  Slider, ELI5Toggle, Annotation, BigNumber,
  MetricCard, MetricExplainer, ExpandableMetrics
} from './UI'

const sigmoid = z => 1 / (1 + Math.exp(-z))
const sigCurve = Array.from({ length: 100 }, (_, i) => {
  const x = -6 + i * 0.12
  return { x: +x.toFixed(2), y: +sigmoid(x).toFixed(4) }
})

export function LogisticRegression() {
  const [sw,     setSw]     = useState(5)
  const [ex,     setEx]     = useState(3)
  const [sender, setSender] = useState(40)

  const { z, prob, isSpam } = useMemo(() => {
    const z_val = 0.12 * sw + 0.18 * ex + 0.04 * sender - 4.5
    const p     = sigmoid(z_val)
    return { z: +z_val.toFixed(2), prob: p, isSpam: p > 0.5 }
  }, [sw, ex, sender])

  const pct = Math.round(prob * 100)

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-semibold text-purple-600 uppercase tracking-widest mb-1">📧 Email Spam Detector</p>
          <h3 className="text-xl font-bold mb-3">Will this email be spam?</h3>
          <p className="text-gray-500 text-sm mb-4 leading-relaxed">
            Logistic regression converts ANY score into a 0-100% probability using the Sigmoid S-curve.
          </p>

          <ELI5Toggle>
            Logistic regression is like a <strong>light dimmer switch</strong>. More evidence of spam (suspicious
            words, fake links) → switch turns toward "SPAM" (100%). Below 50% → "NOT SPAM". The S-curve IS the dimmer! 💡
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="Suspicious Words Count" min={0} max={50}  value={sw}     onChange={setSw}     />
            <Slider label="Exclamation Marks"      min={0} max={20}  value={ex}     onChange={setEx}     />
            <Slider label="Unknown Sender Score"   min={0} max={100} value={sender} onChange={setSender} />
          </div>

          <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
            <div className="flex items-center gap-4 mb-3">
              <BigNumber value={`${pct}%`} label="Spam Probability"
                color={isSpam ? 'text-red-500' : 'text-green-600'} />
              <div className={`px-3 py-1.5 rounded-full font-bold text-sm ${
                isSpam ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'
              }`}>
                {isSpam ? '🚨 SPAM' : '✅ NOT SPAM'}
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: `linear-gradient(90deg, #22c55e, #f0a500 50%, #ef4444)` }} />
            </div>
            <div className="text-xs text-gray-400 mt-1">Threshold at 50% — SPAM above this</div>
          </div>

          <Annotation>
            <strong>Why it's called "regression" if it's a classifier?</strong> Under the hood it predicts a continuous
            probability (0–1), then thresholds at 0.5 for the yes/no decision. The regression part is finding the S-curve!
          </Annotation>

          <ExpandableMetrics label="Understand the Sigmoid, Log Loss, Coefficients, and Odds Ratio">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="Sigmoid Function — the S-curve magic"
                badge="Sigmoid σ(z)"
                badgeColor="purple"
                value={prob.toFixed(3)}
                formula={"σ(z) = 1 / (1 + e⁻ᶻ)\n\nwhere e = 2.71828... (Euler's number)"}
                plain="The Sigmoid SQUASHES any real number into the range (0, 1) — perfect for probabilities! Input z can be anything (−∞ to +∞). Output is always between 0 and 1. z=0 gives exactly 0.5 (coin flip). Large positive z → near 1. Large negative z → near 0."
                example={`Currently: z = ${z}. Plug into σ: 1 / (1 + e^${-z}) = 1 / (1 + ${Math.exp(-z).toFixed(2)}) = ${prob.toFixed(3)}. That's our ${pct}% spam probability!`}
                goodBad={[
                  { type: 'good',    label: '✅ Output always in [0, 1]' },
                  { type: 'good',    label: '✅ Smooth, differentiable (for gradient descent)' },
                  { type: 'neutral', label: '💡 Also called "logistic function"' },
                ]}
              />

              <MetricExplainer
                title="z — the 'logit' (linear combination of features)"
                badge="z (logit)"
                badgeColor="teal"
                value={z}
                formula={"z = w₁·x₁ + w₂·x₂ + ... + wₙ·xₙ + b\n\nThis is just linear regression output!\nThen sigmoid squashes it into probability."}
                plain="z is the raw 'score' before squashing. It's exactly the same as linear regression — weighted sum of features plus bias. The weights (w) are learned from training data. The sigmoid then converts this unbounded score into a probability."
                example={`Our formula: z = 0.12×words + 0.18×exclaims + 0.04×sender − 4.5\nWith ${sw} words, ${ex} exclaims, sender=${sender}:\nz = ${(.12*sw).toFixed(1)} + ${(.18*ex).toFixed(1)} + ${(.04*sender).toFixed(1)} − 4.5 = ${z}`}
                goodBad={[
                  { type: 'neutral', label: '💡 z < 0 → probability < 50%' },
                  { type: 'neutral', label: '💡 z > 0 → probability > 50%' },
                  { type: 'neutral', label: '💡 z = 0 → exactly 50% (decision boundary)' },
                ]}
              />

              <MetricExplainer
                title="Log Loss — how Logistic Regression trains"
                badge="Log Loss (Cross-Entropy)"
                badgeColor="amber"
                formula={"Log Loss = −(1/n) × Σ [ y·log(p) + (1−y)·log(1−p) ]\n\ny = actual label (0 or 1)\np = predicted probability"}
                plain="Log Loss heavily punishes confident WRONG predictions. If the model says '99% spam' and it's actually NOT spam → huge penalty. If it says '51% spam' and wrong → small penalty. This encourages the model to be honestly uncertain rather than overconfident."
                example="Predict 0.99 for actual=1 → Log Loss ≈ 0.01 (great!). Predict 0.99 for actual=0 → Log Loss ≈ 4.6 (disaster!). Predict 0.5 for either → Log Loss ≈ 0.69 (middling). The gradient of log loss is used to update weights."
                goodBad={[
                  { type: 'good',    label: '✅ Lower log loss = better calibrated' },
                  { type: 'bad',     label: '❌ Confident wrong predictions = huge loss' },
                  { type: 'neutral', label: '💡 Also called binary cross-entropy in deep learning' },
                ]}
              />

              <MetricExplainer
                title="Coefficient (w) — how much each feature matters"
                badge="Feature Coefficient"
                badgeColor="blue"
                formula={"For each feature xᵢ:\nexp(wᵢ) = Odds Ratio\n\nOdds Ratio > 1 → feature INCREASES probability\nOdds Ratio < 1 → feature DECREASES probability"}
                plain="The coefficient w tells you the DIRECTION and STRENGTH of each feature's influence. Positive w = this feature makes 'spam' more likely. Negative w = makes it less likely. The magnitude tells you how strongly. Exponentiate it to get the more interpretable 'odds ratio'."
                example={"'suspicious words' has w=0.12 → exp(0.12)=1.13 → each extra suspicious word multiplies the odds of spam by 1.13× (13% increase in odds). After 10 words: 1.13^10 = 3.5× the odds!"}
                goodBad={[
                  { type: 'good',    label: '✅ Highly interpretable (unlike deep learning)' },
                  { type: 'good',    label: '✅ Odds ratios easy to explain to business users' },
                  { type: 'neutral', label: '💡 Access via model.coef_ in sklearn' },
                ]}
              />

              <MetricExplainer
                title="Decision Threshold — when to say YES"
                badge="Threshold"
                badgeColor="red"
                value="0.5"
                formula={"If σ(z) ≥ threshold → predict POSITIVE\nIf σ(z) <  threshold → predict NEGATIVE\n\nDefault: 0.5 (but you CAN change it!)"}
                plain="0.5 is NOT sacred! Change the threshold based on your business cost. If missing spam costs more than false alarms (email of a CEO scam) → lower threshold (0.3). If false alarms are worse (fraud detection for low-value transactions) → raise threshold (0.7). Threshold tuning is a KEY real-world skill."
                example="Cancer screening: lower threshold to 0.3 → catch more cancers (high recall) but also more false alarms. Email spam filter: raise to 0.7 → fewer false alarms (high precision) but some spam slips through."
                goodBad={[
                  { type: 'good',    label: '✅ Tune threshold based on business cost' },
                  { type: 'neutral', label: '💡 Use ROC curve to pick optimal threshold' },
                  { type: 'bad',     label: '❌ Don\'t blindly use 0.5 in production' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-400 mb-2 text-center">The S-Curve (Sigmoid)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sigCurve} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="x" tick={{ fontSize: 10 }}
                  label={{ value: 'z (weighted sum)', position: 'insideBottom', offset: -10, fontSize: 11 }} />
                <YAxis domain={[0, 1]} tickFormatter={v => `${Math.round(v * 100)}%`} tick={{ fontSize: 10 }}
                  label={{ value: 'P(Spam)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${Math.round(v * 100)}%`, 'Probability']} />
                <ReferenceLine y={0.5} stroke="rgba(239,68,68,.5)" strokeDasharray="5 3"
                  label={{ value: 'Threshold 50%', fontSize: 10, fill: '#ef4444' }} />
                <ReferenceLine x={z} stroke="#f0a500" strokeWidth={2}
                  label={{ value: `z=${z}`, fontSize: 10, fill: '#f0a500', position: 'top' }} />
                <Line dataKey="y" stroke="#6c47ff" strokeWidth={3} dot={false} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4">
            <p className="text-xs font-bold text-gray-500 mb-2">Confusion Matrix (test set)</p>
            <div className="grid grid-cols-3 gap-1 text-xs max-w-sm">
              <div />
              <div className="text-center font-bold text-gray-400 pb-1">Pred: Spam</div>
              <div className="text-center font-bold text-gray-400 pb-1">Pred: Not</div>
              <div className="text-right font-bold text-gray-400 pr-2">Real: Spam</div>
              <div className="text-center py-2 bg-green-100 text-green-700 font-bold rounded">TP: 92</div>
              <div className="text-center py-2 bg-red-100 text-red-600 font-bold rounded">FN: 8</div>
              <div className="text-right font-bold text-gray-400 pr-2">Real: Not</div>
              <div className="text-center py-2 bg-red-100 text-red-600 font-bold rounded">FP: 15</div>
              <div className="text-center py-2 bg-green-100 text-green-700 font-bold rounded">TN: 885</div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
              <strong>TP</strong> = True Positive (caught spam) · <strong>FN</strong> = False Negative (missed spam!)<br />
              <strong>FP</strong> = False Positive (legit email flagged) · <strong>TN</strong> = True Negative (left legit alone)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
