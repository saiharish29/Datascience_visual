// src/components/Concepts.jsx
// Bias/Variance, Overfitting, SMOTE — with deep metric explanations

import { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import {
  Slider, ELI5Toggle, Annotation,
  MetricCard, MetricExplainer, ExpandableMetrics
} from './UI'

/* ═══════════════════════════════════════════════════
   BIAS vs VARIANCE
═══════════════════════════════════════════════════ */
const complexities = Array.from({ length: 20 }, (_, i) => i + 1)
const biasData     = complexities.map(c => +(Math.max(0.05, 2 - c * 0.18)).toFixed(3))
const varianceData = complexities.map(c => +(0.02 + c * 0.015 + c * c * 0.005).toFixed(3))
const totalData    = complexities.map((_, i) => +(biasData[i] + varianceData[i]).toFixed(3))
const bvChartData  = complexities.map((c, i) => ({
  complexity: c, bias: biasData[i], variance: varianceData[i], total: totalData[i],
}))

function BullseyeTarget({ dots, label, labelColor = '#6b7280' }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28 rounded-full border-2 border-dashed border-purple-200 bg-gray-50">
        <div className="absolute inset-5 rounded-full border border-purple-100" />
        <div className="absolute inset-10 rounded-full border border-purple-100" />
        {dots.map((d, i) => (
          <div key={i}
            className="absolute w-3 h-3 rounded-full transform -translate-x-1/2 -translate-y-1/2"
            style={{ background: d.color, left: `${d.x}%`, top: `${d.y}%` }}
          />
        ))}
      </div>
      <div className="text-xs font-bold mt-2 text-center" style={{ color: labelColor }}>{label}</div>
    </div>
  )
}

export function BiasVariance() {
  const [complexity, setComplexity] = useState(3)

  const { bias, variance, total } = useMemo(() => ({
    bias:     biasData[complexity - 1],
    variance: varianceData[complexity - 1],
    total:    totalData[complexity - 1],
  }), [complexity])

  const label = (v, thresholds) => v > thresholds[1] ? 'High' : v > thresholds[0] ? 'Med' : 'Low'

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <ELI5Toggle>
            <strong>Bias</strong> = always missing the target in the same direction (like always throwing LEFT of the bullseye).
            <br /><strong>Variance</strong> = your shots are all over the place (inconsistent).
            <br />Perfect model: LOW bias AND LOW variance! 🎯
          </ELI5Toggle>

          <div className="mt-4 flex flex-wrap gap-6 justify-center">
            <BullseyeTarget label={<>High Bias<br />Low Variance</>}
              dots={[{x:30,y:28,color:'#ef4444'},{x:32,y:32,color:'#ef4444'},{x:28,y:30,color:'#ef4444'},{x:34,y:26,color:'#ef4444'}]} />
            <BullseyeTarget label={<>Low Bias<br />High Variance</>} labelColor="#f0a500"
              dots={[{x:20,y:20,color:'#f0a500'},{x:75,y:20,color:'#f0a500'},{x:60,y:75,color:'#f0a500'},{x:15,y:65,color:'#f0a500'}]} />
            <BullseyeTarget label={<>Low Bias ✅<br />Low Variance</>} labelColor="#22c55e"
              dots={[{x:46,y:48,color:'#22c55e'},{x:52,y:52,color:'#22c55e'},{x:48,y:55,color:'#22c55e'},{x:54,y:46,color:'#22c55e'}]} />
          </div>

          <div className="mt-4">
            <Slider label="Model Complexity" min={1} max={20} value={complexity} onChange={setComplexity} />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <MetricCard value={label(bias, [0.4, 1])}        label="Bias²"       hint="From wrong assumptions" />
            <MetricCard value={label(variance, [0.1, 0.3])}   label="Variance"    hint="Sensitivity to data" color="teal" />
            <MetricCard value={label(total, [0.7, 1.5])}      label="Total Error" hint="Sum of both"         color="gold" />
          </div>

          <ExpandableMetrics label="What exactly are Bias, Variance, and Irreducible Error?">
            <div className="grid grid-cols-1 gap-3">

              <MetricExplainer
                title="Bias — systematic error from wrong assumptions"
                badge="Bias²"
                badgeColor="red"
                value={bias.toFixed(2)}
                formula={"Bias = E[f̂(x)] − f(x)\n\nE[f̂(x)] = model's AVERAGE prediction across many training sets\nf(x) = true underlying function\n\nBias² is squared to keep it positive"}
                plain="Bias comes from the model being too SIMPLE to capture reality. Using a straight line to fit a curve = high bias. The model is 'biased' toward its own simple assumptions. It will be wrong in the SAME direction on new data — that's the systematic pattern. High bias = UNDERFITTING."
                example="True pattern is sin(x), you fit a straight line. No matter what training data you use, your line will miss the peaks and troughs. Average prediction across 100 training sets = still a straight line. That consistent error = bias."
                goodBad={[
                  { type: 'bad',     label: '❌ High bias → systematic underfitting' },
                  { type: 'good',    label: '✅ Low bias achieved via complex models' },
                  { type: 'neutral', label: '💡 Reduce bias: deeper trees, more features, neural nets' },
                ]}
              />

              <MetricExplainer
                title="Variance — sensitivity to training data"
                badge="Variance"
                badgeColor="blue"
                value={variance.toFixed(2)}
                formula={"Variance = E[ (f̂(x) − E[f̂(x)])² ]\n\nHow much does the prediction change if you retrain on slightly different data?"}
                plain="Variance measures how DIFFERENT your model would look if you trained it on slightly different data. High variance = model memorises each specific training set, so small data changes → very different models. The model is erratic and inconsistent. High variance = OVERFITTING."
                example="Train a 15-degree polynomial on data A → wiggly curve #1. Train same model on data B (slightly different) → completely different wiggly curve #2. The model is at the mercy of its training data. Predictions are unreliable."
                goodBad={[
                  { type: 'bad',     label: '❌ High variance → overfitting' },
                  { type: 'good',    label: '✅ Reduce variance via bagging, regularisation, more data' },
                  { type: 'neutral', label: '💡 Random Forest uses bagging to reduce variance' },
                ]}
              />

              <MetricExplainer
                title="Bias-Variance Decomposition — the full error equation"
                badge="Total Error"
                badgeColor="purple"
                value={total.toFixed(2)}
                formula={"Expected Error = Bias² + Variance + Irreducible Error\n\nIrreducible Error = noise inherent to the data (can't be fixed by any model)"}
                plain="Every prediction error can be decomposed into three parts: (1) Bias² — error from wrong assumptions, (2) Variance — error from sensitivity to training data, (3) Irreducible Error — random noise in the data you cannot remove. You can optimize bias and variance via model choice but irreducible error is your lower bound."
                example={`At complexity=${complexity}: Bias²=${bias.toFixed(2)} + Variance=${variance.toFixed(2)} = Total=${total.toFixed(2)}. Simple models (low complexity): bias dominates. Complex models (high complexity): variance dominates. Sweet spot is in the middle!`}
                goodBad={[
                  { type: 'good',    label: '✅ Good model: balanced bias & variance' },
                  { type: 'neutral', label: '💡 The U-shaped total error curve is famous' },
                  { type: 'bad',     label: '❌ Irreducible error can\'t be eliminated' },
                ]}
              />

              <MetricExplainer
                title="The Tradeoff — why you can't have both zero"
                badge="Bias-Variance Tradeoff"
                badgeColor="amber"
                formula="Complex models: low bias, HIGH variance\nSimple models: HIGH bias, low variance\n\nCan't minimise both simultaneously"
                plain="You can always reduce bias by making the model more complex — but that increases variance. You can always reduce variance by simplifying — but that increases bias. The art of ML is finding the sweet spot where TOTAL error is minimised. This is why we use cross-validation to tune complexity."
                example="Shallow decision tree (depth=2): high bias (can't capture nuance), low variance (stable). Deep tree (depth=20): low bias (captures everything), high variance (memorises noise). Sweet spot: depth=5-8 usually!"
                goodBad={[
                  { type: 'good',    label: '✅ Ensembles (RF, boosting) sidestep tradeoff nicely' },
                  { type: 'neutral', label: '💡 Regularisation (L1/L2) reduces variance at cost of tiny bias' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bvChartData} margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
              <XAxis dataKey="complexity" label={{ value: 'Complexity', position: 'insideBottom', offset: -10, fontSize: 11 }} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} label={{ value: 'Error', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Line dataKey="bias"     name="Bias²"       stroke="#ef4444" strokeWidth={2}   dot={false} />
              <Line dataKey="variance" name="Variance"    stroke="#3b82f6" strokeWidth={2}   dot={false} />
              <Line dataKey="total"    name="Total Error" stroke="#6c47ff" strokeWidth={2.5} dot={false} />
              <Line dataKey={() => total} name="Current"
                data={[bvChartData[complexity - 1]]}
                dot={{ r: 8, fill: '#f0a500' }} strokeWidth={0} legendType="none" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   OVERFITTING
═══════════════════════════════════════════════════ */
const degrees = Array.from({ length: 10 }, (_, i) => i + 1)
const trainScores = degrees.map(d => Math.min(99, 60 + d * 3.8))
const testScores  = degrees.map(d =>
  d <= 3 ? 60 + d * 10 : d <= 5 ? 90 : 90 - (d - 5) * 7
)
const overfitData = degrees.map((d, i) => ({
  degree: `Deg ${d}`, train: Math.round(trainScores[i]), test: Math.round(testScores[i])
}))

export function Overfitting() {
  const [deg, setDeg] = useState(1)

  const train  = Math.round(trainScores[deg - 1])
  const test   = Math.round(testScores[deg - 1])
  const gap    = train - test
  const status = deg <= 2 ? 'Underfit 😴' : gap > 14 ? 'Overfit! ⚠️' : 'Good Fit ✅'

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <ELI5Toggle>
            <strong>Overfitting</strong> = memorising the textbook so well you can't answer new questions.
            <br /><strong>Underfitting</strong> = too lazy to even read the textbook.
            <br />Good model = learns the <em>pattern</em>, not the noise! 📚
          </ELI5Toggle>

          <Annotation>
            <strong>Golden rule:</strong> A good model performs well on data it has NEVER seen (Test set).
            If Train score is high but Test score is low → you're overfitting.
          </Annotation>

          <div className="mt-4">
            <Slider label="Polynomial Degree (model complexity)" min={1} max={10} value={deg} onChange={setDeg} />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <MetricCard value={`${train}%`} label="Train Score" hint="Fit on training data" color="purple" />
            <MetricCard value={`${test}%`}  label="Test Score"  hint="On unseen data"         color="teal"   />
            <MetricCard value={status}      label="Status"      hint="Diagnosis"              color={gap > 14 ? 'red' : 'green'} />
          </div>

          {gap > 10 && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              ⚠️ Train–test gap is <strong>{gap}%</strong>. Model memorised training data!
              Try: regularisation (L1/L2), more data, simpler model, or dropout.
            </div>
          )}
          {deg <= 2 && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-700">
              😴 Model is too simple — can't capture the patterns. Try: more features, higher degree, deeper tree.
            </div>
          )}

          <ExpandableMetrics label="Train/Test Split, Gap, Regularisation — the complete story">
            <div className="grid grid-cols-1 gap-3">

              <MetricExplainer
                title="Train Score — how well the model fits its training data"
                badge="Train Score"
                badgeColor="purple"
                value={`${train}%`}
                formula="score = 1 − Σ(yₜᵣₐᵢₙ − ŷ)² / Σ(yₜᵣₐᵢₙ − ȳ)²"
                plain="Train score tells you how well the model memorised/learned from the data it SAW. A perfect train score (100%) often means the model memorised including noise — that's overfitting! We want HIGH train score but not 100% perfect."
                example="100% train score with 70% test score = classic overfit. 85% train with 83% test = healthy fit. 60% train with 62% test = underfit (model too simple)."
                goodBad={[
                  { type: 'bad',     label: '❌ 100% train score is a RED FLAG' },
                  { type: 'good',    label: '✅ Want 85-95% train score usually' },
                ]}
              />

              <MetricExplainer
                title="Test Score — the ONLY number that matters in production"
                badge="Test Score"
                badgeColor="teal"
                value={`${test}%`}
                formula="score evaluated on held-out data the model has NEVER seen"
                plain="The test set simulates 'new data in production'. Train on 80% of data, test on the other 20%. The test score is your honest estimate of how well the model will perform on REAL future data. Never peek at the test set until final evaluation!"
                example="You have 1000 customer records. Split: 800 train + 200 test. Train the model on 800. Predict the 200. If predictions match actual outcomes 85% of time → test score = 0.85. This is what the model will do tomorrow on new customers."
                goodBad={[
                  { type: 'good',    label: '✅ Test score = true business value' },
                  { type: 'bad',     label: '❌ Don\'t tune hyperparameters on test set (use validation!)' },
                  { type: 'neutral', label: '💡 Always stratify your split (preserve class ratios)' },
                ]}
              />

              <MetricExplainer
                title="Train/Test Gap — the overfitting alarm bell"
                badge="Gap"
                badgeColor="red"
                value={`${gap}%`}
                formula="Gap = Train Score − Test Score"
                plain="The gap is THE diagnostic metric for overfitting. Small gap (<5%) = model generalises well. Medium gap (5-10%) = mild overfitting, probably OK. Large gap (>15%) = severe overfitting, model memorised noise."
                example={`Our model: Train=${train}%, Test=${test}%, Gap=${gap}%. ${gap > 14 ? 'SEVERE OVERFITTING — take action!' : gap > 5 ? 'Mild overfit, acceptable.' : 'Healthy generalisation!'}`}
                goodBad={[
                  { type: 'good',    label: '✅ Gap < 5% = great generalisation' },
                  { type: 'neutral', label: '💡 Gap 5-10% = usually acceptable' },
                  { type: 'bad',     label: '❌ Gap > 15% = overfit, fix it!' },
                ]}
              />

              <MetricExplainer
                title="How to FIX overfitting — practitioner's toolkit"
                badge="Fixes"
                badgeColor="green"
                formula="Reduce model variance via:\n1. More training data\n2. Regularisation (L1/L2)\n3. Simpler model\n4. Dropout (neural nets)\n5. Early stopping"
                plain="Overfitting is the most common problem in ML. Here's the toolkit, in order of effectiveness: (1) Get more data — always helps if possible, (2) Add regularisation — penalise large weights, (3) Reduce complexity — smaller tree, fewer layers, (4) Use dropout — randomly ignore neurons during training, (5) Early stopping — stop training when test score peaks."
                example="Neural net overfits: add Dropout(0.3) + L2 regularisation + early stopping after 10 epochs no improvement. Random Forest overfits: reduce max_depth, add min_samples_leaf=20. Polynomial regression overfits: use Ridge or Lasso instead."
                goodBad={[
                  { type: 'good',    label: '✅ Always try regularisation FIRST' },
                  { type: 'good',    label: '✅ More data > fancier algorithms' },
                  { type: 'neutral', label: '💡 Ensemble models (bagging) resist overfitting' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overfitData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
              <XAxis dataKey="degree" tick={{ fontSize: 10 }} />
              <YAxis domain={[50, 105]} tick={{ fontSize: 10 }} label={{ value: 'Score %', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Line dataKey="train" name="Train Score" stroke="#6c47ff" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line dataKey="test"  name="Test Score"  stroke="#f0a500" strokeWidth={2.5} dot={{ r: 4 }} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-center text-gray-400 mt-1">Notice train keeps climbing while test drops — that's overfitting!</p>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   SMOTE
═══════════════════════════════════════════════════ */
export function SMOTE() {
  const [rate,     setRate]     = useState(2)
  const [oversamp, setOversamp] = useState(200)

  const { healthy, original, synthetic, accBefore, accAfter, recall } = useMemo(() => {
    const total     = 1000
    const orig      = Math.round(total * rate / 100)
    const hlthy     = total - orig
    const synth     = Math.round(orig * ((oversamp - 100) / 100))
    return {
      healthy:   hlthy, original: orig, synthetic: synth,
      accBefore: Math.round(100 - rate * 0.05),
      accAfter:  Math.round(75 + rate * 0.5 - Math.max(0, (oversamp - 300) * 0.02)),
      recall:    Math.round(20 + oversamp * 0.14),
    }
  }, [rate, oversamp])

  const smoteData = [
    { name: 'Before SMOTE', healthy, disease: original, synthetic: 0 },
    { name: 'After SMOTE',  healthy, disease: original, synthetic },
  ]

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-semibold text-purple-600 uppercase tracking-widest mb-1">🏥 Medical Diagnosis Example</p>
          <h3 className="text-xl font-bold mb-3">Class Imbalance Problem</h3>
          <p className="text-gray-500 text-sm mb-4 leading-relaxed">
            Only {rate}% of patients have the rare disease. A naive model that ALWAYS predicts "healthy"
            gets <strong>{Math.round(100 - rate)}% accuracy</strong> — but catches ZERO sick patients! 😱
          </p>

          <ELI5Toggle>
            SMOTE creates new "fake" examples of the rare class by interpolating between real ones.
            Like photocopying rare trading cards with slight variations so your model sees enough to learn! 🃏
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="Disease Prevalence"   min={1}   max={30}  value={rate}     onChange={setRate}     unit="%" />
            <Slider label="SMOTE Oversampling"    min={100} max={500} step={50} value={oversamp} onChange={setOversamp} unit="%" />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <MetricCard value={`${accBefore}%`} label="Acc Before"   hint="Misleading!" color="red"    />
            <MetricCard value={`${accAfter}%`}  label="Acc After"    hint="Lower but real" color="purple" />
            <MetricCard value={`${recall}%`}    label="Recall After" hint="What matters"  color="green"  />
          </div>

          <Annotation>
            ⚡ Accuracy DROPPED (98% → 87%) but recall JUMPED (20% → 76%). The "dumb baseline" had 98% accuracy
            by saying "healthy" to everyone. SMOTE-trained model actually catches sick patients — the real goal!
          </Annotation>

          <ExpandableMetrics label="SMOTE algorithm details, Class Imbalance, Resampling techniques">
            <div className="grid grid-cols-1 gap-3">

              <MetricExplainer
                title="How SMOTE actually works — step by step"
                badge="SMOTE Algorithm"
                badgeColor="purple"
                formula={"1. For each minority point X:\n2. Find its k nearest minority neighbours\n3. Pick one neighbour N randomly\n4. New point = X + λ × (N − X), where λ ∈ [0,1]\n5. Repeat until you have enough synthetic samples"}
                plain="SMOTE (Synthetic Minority Oversampling TEchnique) creates new minority samples by interpolating between existing minority points. Unlike simple duplication, these synthetic points are PLAUSIBLE variations — they live between real minority examples in feature space. The result: the model learns the minority class's patterns without just memorising the few examples."
                example="Minority point A=[30yrs, $50K salary, sick]. Nearest neighbour B=[35yrs, $55K, sick]. Pick λ=0.6. Synthetic = A + 0.6×(B−A) = [33yrs, $53K, sick]. A realistic new sick patient was created!"
                goodBad={[
                  { type: 'good',    label: '✅ Creates plausible synthetic samples' },
                  { type: 'good',    label: '✅ Much better than random duplication' },
                  { type: 'bad',     label: '❌ Can blur class boundaries if overused' },
                  { type: 'neutral', label: '💡 pip install imbalanced-learn' },
                ]}
              />

              <MetricExplainer
                title="Class Imbalance — why accuracy lies"
                badge="Class Imbalance"
                badgeColor="red"
                formula={"Imbalance Ratio = majority count / minority count\n\nSevere: >20:1 (e.g., fraud ~99.9% legit, 0.1% fraud)\nModerate: 4:1 (20% minority)\nMild: 2:1 (33% minority)"}
                plain="When one class dominates (95%+), classifiers learn to just predict the majority and get high accuracy. This is the single most common pitfall in real-world ML. Solutions: resampling (SMOTE, random undersampling), class weights, different evaluation metric (F1, recall)."
                example="Fraud detection: 99.9% legit, 0.1% fraud. Model predicts 'legit' for everything → 99.9% accuracy — but catches ZERO fraud! Classification report shows recall for 'fraud' class = 0%. That's the real story."
                goodBad={[
                  { type: 'bad',     label: '❌ NEVER rely on accuracy for imbalanced data' },
                  { type: 'good',    label: '✅ Use Precision/Recall/F1 instead' },
                  { type: 'good',    label: '✅ Use stratified split/CV' },
                ]}
              />

              <MetricExplainer
                title="Recall — the most important metric for rare events"
                badge="Recall (Sensitivity)"
                badgeColor="green"
                value={`${recall}%`}
                formula={"Recall = TP / (TP + FN)\n\n= 'Of all actually sick patients, how many did we catch?'"}
                plain="Recall is THE metric when missing positives is expensive (disease, fraud, churn). It's the % of true positives you caught. FN (false negative) = a sick patient you missed — often catastrophic. High recall = few FNs = patients aren't missed."
                example="100 actually sick patients. Model flags 80 as sick correctly (TP=80), misses 20 (FN=20). Recall = 80/100 = 80%. Those 20 missed patients could die without treatment. If it's cancer screening — unacceptable."
                goodBad={[
                  { type: 'good',    label: '✅ Prioritise recall for medical/safety' },
                  { type: 'neutral', label: '💡 Precision-Recall tradeoff: can\'t maximise both' },
                  { type: 'neutral', label: '💡 Also called TPR (True Positive Rate), Sensitivity' },
                ]}
              />

              <MetricExplainer
                title="SMOTE alternatives — other resampling approaches"
                badge="Alternatives"
                badgeColor="amber"
                formula={"1. Random Oversampling — duplicate minority (risks overfit)\n2. Random Undersampling — drop majority (loses info)\n3. SMOTE — synthesise new minority\n4. ADASYN — SMOTE weighted by difficulty\n5. Class weights — no resampling, just weight loss"}
                plain="SMOTE isn't the only option. Random oversampling just duplicates minority points (risks overfitting). Random undersampling discards majority points (loses signal). ADASYN is like SMOTE but creates MORE samples near hard-to-classify boundaries. Class weighting avoids resampling entirely — tells the loss function 'a mistake on minority is 10x worse'."
                example="99:1 imbalance with 100 minority samples. Random oversampling: minority duplicated 99x (total 9,900 minorities) — model memorises. SMOTE: creates NEW diverse minority points. Class weights: scikit-learn's class_weight='balanced' automatically weights errors."
                goodBad={[
                  { type: 'good',    label: '✅ Try class_weight FIRST (simplest)' },
                  { type: 'good',    label: '✅ SMOTE for severe imbalance' },
                  { type: 'bad',     label: '❌ Random oversampling usually worst choice' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={smoteData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} label={{ value: 'Samples', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <Tooltip />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="healthy"   name="Healthy"            fill="rgba(59,130,246,.7)"  stackId="a" />
              <Bar dataKey="disease"   name="Disease (original)" fill="rgba(239,68,68,.7)"   stackId="a" />
              <Bar dataKey="synthetic" name="Disease (SMOTE)"    fill="rgba(239,68,68,.35)"  stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
