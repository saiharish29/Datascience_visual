// src/components/TreeModels.jsx
// Decision Tree and Random Forest with full metric/concept explanations

import { useState, useMemo } from 'react'
import {
  LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import {
  Slider, ELI5Toggle, Annotation, BigNumber,
  MetricCard, MetricExplainer, ExpandableMetrics, Term
} from './UI'

/* ═══════════════════════════════════════════════════
   DECISION TREE
═══════════════════════════════════════════════════ */
export function DecisionTree() {
  const [depth,  setDepth]  = useState(3)
  const [hours,  setHours]  = useState(50)
  const [level,  setLevel]  = useState(6)

  const prediction = useMemo(() => {
    let score
    if (hours >= 60) score = level >= 7 ? 9200 : 7400
    else             score = level >= 5 ? 5100 : 2800
    return Math.round(score * (1 + (depth - 3) * 0.03))
  }, [hours, level, depth])

  const chartData = useMemo(() => {
    const segments = Math.min(depth, 5)
    const step = 200 / segments
    return Array.from({ length: 21 }, (_, i) => {
      const h       = i * 10
      const actual  = Math.round(800 * Math.sqrt(h) + level * 500 + (Math.random() - 0.5) * 400)
      const segIdx  = Math.floor(h / step)
      const segBase = segIdx * 1800 / segments
      const pred    = Math.round(segBase + level * 350 + 1500)
      return { hours: h, actual, predicted: pred }
    })
  }, [depth, level])

  // Simulated metrics
  const gini    = (0.38 - depth * 0.05).toFixed(2)
  const mse     = Math.round(800 - depth * 90)
  const r2      = (Math.min(0.95, 0.62 + depth * 0.08)).toFixed(2)
  const leaves  = Math.pow(2, depth)

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-semibold text-purple-600 uppercase tracking-widest mb-1">🎮 Real-World Example</p>
          <h3 className="text-xl font-bold mb-3">Game Score Predictor</h3>
          <p className="text-gray-500 text-sm mb-4 leading-relaxed">
            A Decision Tree asks YES/NO questions, like a game of 20 questions. Adjust depth to see how it splits!
          </p>

          <ELI5Toggle>
            Imagine a flowchart game: "Is the player experienced? → Yes → Did they practice? → Yes → HIGH score!"
            That's it — a set of YES/NO questions leading to a prediction. 🌳
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="Tree Depth"                min={1} max={5}   value={depth} onChange={setDepth} />
            <Slider label="Hours Practiced"           min={0} max={200} value={hours} onChange={setHours} />
            <Slider label="Player Level (1–10)"       min={1} max={10}  value={level} onChange={setLevel} />
          </div>

          <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
            <BigNumber value={prediction.toLocaleString()} label="Predicted Game Score" />
          </div>

          <div className="grid grid-cols-4 gap-2 mt-3">
            <MetricCard value={depth}   label="Depth"    hint="# of question layers" />
            <MetricCard value={leaves}  label="Leaves"   hint="Terminal predictions" color="teal" />
            <MetricCard value={gini}    label="Gini"     hint="Split impurity"       color="gold" />
            <MetricCard value={r2}      label="R²"       hint="Higher = better"      color="green" />
          </div>

          <Annotation>
            ⚠️ <strong>Overfitting risk:</strong> Deeper trees (4+) memorise training data.
            Each extra depth doubles the number of leaves — at depth 5 you have {Math.pow(2,5)} tiny bins!
          </Annotation>

          {/* FULL EXPLAINER */}
          <ExpandableMetrics label="What do Gini, Depth, Leaves and R² mean?">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="Depth — how many questions deep the tree goes"
                badge="Depth"
                badgeColor="purple"
                value={depth}
                formula="Depth = longest path from root to any leaf"
                plain="Each level of depth is ONE yes/no question. Depth 1 = root splits into 2 leaves. Depth 3 = up to 8 leaves. Deeper tree = more specific rules, but also more likely to memorise noise."
                example="Depth 2 tree: (1) Hours ≥ 60? → (2) Level ≥ 7? → Score 9,200. That's 2 questions to reach a prediction."
                goodBad={[
                  { type: 'good',    label: '✅ Depth 3–5 usually sweet spot' },
                  { type: 'bad',     label: '❌ Depth 10+ → overfits' },
                  { type: 'neutral', label: '💡 Control with max_depth in sklearn' },
                ]}
              />
              <MetricExplainer
                title="Gini Impurity — how 'mixed up' a node is"
                badge="Gini Impurity"
                badgeColor="amber"
                value={gini}
                formula={"Gini = 1 − Σ (pᵢ)²\n\nwhere pᵢ = proportion of class i in the node"}
                plain="Gini measures how mixed a group is. 0 = perfectly pure (all same class). 0.5 = 50/50 mix (maximum confusion for binary). The tree picks splits that REDUCE Gini the most — i.e. separates classes cleanly."
                example="Node with 10 sick + 10 healthy → Gini = 1 − (0.5² + 0.5²) = 0.5 (worst). After a perfect split: 10 sick in one leaf, 10 healthy in other → Gini = 0 (best). Information Gain = old Gini − new Gini."
                goodBad={[
                  { type: 'good',    label: '✅ Lower Gini = purer nodes' },
                  { type: 'neutral', label: '💡 Gini = 0 means perfect separation' },
                  { type: 'neutral', label: '💡 Alternative: Entropy (similar idea)' },
                ]}
              />
              <MetricExplainer
                title="Leaves — the final prediction buckets"
                badge="Leaves"
                badgeColor="teal"
                value={leaves}
                formula="Max leaves = 2^depth (for balanced binary tree)"
                plain="Each leaf is a terminal decision — a prediction. Every data point follows the tree down and lands in exactly ONE leaf. The leaf's prediction is the AVERAGE target value of all training samples that ended up there."
                example={`Depth=${depth} → up to ${leaves} leaves. If you have 100 training samples, each leaf averages ~${Math.max(1, Math.round(100/leaves))} samples. Too few samples per leaf = memorisation!`}
                goodBad={[
                  { type: 'good',    label: '✅ Aim for 20+ samples per leaf' },
                  { type: 'bad',     label: '❌ 1 sample per leaf = pure memorisation' },
                  { type: 'neutral', label: '💡 Control with min_samples_leaf' },
                ]}
              />
              <MetricExplainer
                title="MSE — how Decision Trees pick splits for REGRESSION"
                badge="MSE (for regression)"
                badgeColor="red"
                value={mse}
                formula={"MSE = Σ(yᵢ − ȳ)² / n\n\nFor classification, trees use Gini. For regression, they use MSE (variance within a node)."}
                plain="For regression trees (predicting numbers, not classes), Gini isn't used. Instead trees minimise MSE — the variance of target values within each node. A 'pure' regression node has all similar target values."
                example="Node has houses priced: $100K, $200K, $300K → high MSE. Split by size → Node A: $100K, $120K, $110K (low MSE) + Node B: $280K, $310K, $300K (low MSE). Both nodes now have similar prices — great split!"
                goodBad={[
                  { type: 'good',    label: '✅ Lower MSE = better split' },
                  { type: 'neutral', label: '💡 Also called "variance reduction"' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          {/* Visual tree */}
          <div className="bg-gray-50 rounded-xl p-4 text-center text-xs overflow-x-auto mb-4">
            <div className="inline-block px-4 py-2 rounded-lg bg-purple-600 text-white font-bold mb-2">
              Hours ≥ 60?
            </div>
            <div className="flex justify-center gap-8 mt-2">
              <div className="flex flex-col items-center">
                <span className="text-purple-400 text-xs mb-1">YES</span>
                <div className="px-3 py-2 rounded-lg bg-purple-100 text-purple-700 font-semibold mb-2">Level ≥ 7?</div>
                <div className="flex gap-3">
                  <div>
                    <span className="text-green-500 text-xs">YES</span>
                    <div className="px-2 py-1 rounded bg-green-100 text-green-700 font-bold mt-1">9,200</div>
                  </div>
                  <div>
                    <span className="text-red-400 text-xs">NO</span>
                    <div className="px-2 py-1 rounded bg-green-100 text-green-700 font-bold mt-1">7,400</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-red-400 text-xs mb-1">NO</span>
                <div className="px-3 py-2 rounded-lg bg-purple-100 text-purple-700 font-semibold mb-2">Level ≥ 5?</div>
                <div className="flex gap-3">
                  <div>
                    <span className="text-green-500 text-xs">YES</span>
                    <div className="px-2 py-1 rounded bg-red-100 text-red-600 font-bold mt-1">5,100</div>
                  </div>
                  <div>
                    <span className="text-red-400 text-xs">NO</span>
                    <div className="px-2 py-1 rounded bg-red-100 text-red-600 font-bold mt-1">2,800</div>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-3 leading-relaxed">
              Each box is a NODE. Purple = internal question. Green/Red = LEAF (final prediction).
            </p>
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="hours" label={{ value: 'Hours', position: 'insideBottom', offset: -2, fontSize: 10 }} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line dataKey="actual"    stroke="rgba(108,71,255,.4)" strokeWidth={1.5} dot={false} name="Actual" />
                <Line dataKey="predicted" stroke="#f0a500"             strokeWidth={2}   dot={false} strokeDasharray="6 3" name="Predicted" />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs text-gray-400 mt-1 text-center">
              Notice the step-function! Trees predict CONSTANTS within each leaf region.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   RANDOM FOREST
═══════════════════════════════════════════════════ */
const baseReturns = Array.from({ length: 60 }, (_, i) =>
  +(12 + 4 * Math.sin(i * 0.2) + (Math.random() - 0.5) * 3).toFixed(2)
)

export function RandomForest() {
  const [trees,    setTrees]    = useState(50)
  const [features, setFeatures] = useState(60)
  const [vol,      setVol]      = useState(35)

  const { chartData, returnVal, conf, confPct, oob, variance } = useMemo(() => {
    const noise = 5 * (1 - Math.min(trees, 100) / 100) * (vol / 50)
    const band  = noise * 0.6
    const preds = baseReturns.map(v => +(v + (Math.random() - 0.5) * noise).toFixed(2))
    const data  = preds.map((pred, i) => ({
      idx:    i,
      actual: baseReturns[i],
      pred,
      upper:  +(pred + band).toFixed(2),
      lower:  +(pred - band).toFixed(2),
    }))

    return {
      chartData: data,
      returnVal: (12 + Math.random() * 5 - vol * 0.05).toFixed(1),
      conf:      (noise * 0.3).toFixed(1),
      confPct:   Math.max(30, Math.round(50 + trees / 4 - vol * 0.3)),
      oob:       (0.85 + Math.min(trees, 100) / 1000).toFixed(3),
      variance:  trees < 20 ? 'High' : trees < 80 ? 'Medium' : 'Low',
    }
  }, [trees, features, vol])

  // Simulated feature importances
  const featImportances = [
    { feat: 'Volatility',    imp: 0.34 },
    { feat: 'Sector',        imp: 0.22 },
    { feat: 'P/E Ratio',     imp: 0.18 },
    { feat: 'Prev Return',   imp: 0.14 },
    { feat: 'Dividend',      imp: 0.08 },
    { feat: 'Size',          imp: 0.04 },
  ]

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-semibold text-purple-600 uppercase tracking-widest mb-1">🗳️ Wisdom of the Crowd</p>
          <h3 className="text-xl font-bold mb-3">Stock Return Predictor</h3>
          <p className="text-gray-500 text-sm mb-4 leading-relaxed">
            Random Forest trains <em>many different trees</em> and averages their predictions.
            More trees = more stable, reliable results!
          </p>

          <ELI5Toggle>
            Imagine asking 100 friends to guess your age from a photo. Each friend sees slightly different things.
            Average all guesses — it's usually better than any single guess! That's Random Forest. 🌲🌲🌲
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="Number of Trees"       min={1}  max={200} value={trees}    onChange={setTrees}    />
            <Slider label="Max Features per Tree"  min={10} max={100} value={features} onChange={setFeatures} unit="%" />
            <Slider label="Market Volatility"     min={0}  max={100} value={vol}      onChange={setVol}      />
          </div>

          <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
            <div className="flex gap-6">
              <BigNumber value={`${returnVal}%`} label="Predicted Return" />
              <BigNumber value={`±${conf}%`} label="Confidence Band" color="text-teal-500" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <MetricCard value={trees}    label="Trees"     hint="More = stable" />
            <MetricCard value={oob}      label="OOB Score" hint="Built-in test acc" color="teal" />
            <MetricCard value={variance} label="Variance"  hint="Lower = consistent" color="gold" />
          </div>

          <ExpandableMetrics label="What do OOB Score, Bagging, and Feature Importance mean?">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="OOB Score — Out-Of-Bag Score (free test set!)"
                badge="OOB Score"
                badgeColor="teal"
                value={oob}
                formula={"OOB Score = accuracy on trees' unused samples\n\nFor each tree, ~37% of data is NOT used for training\n(random sampling with replacement leaves this out)"}
                plain="Random Forest gives you a free test set! Each tree is trained on a random subset of data with replacement (bagging). On average 37% of the original data is LEFT OUT for that tree. Predict those 'out-of-bag' samples → instant validation without needing a separate test set!"
                example="1000 training samples, 100 trees. Tree 1 is built from 1000 bootstrap samples → ~370 originals never used. Test tree 1 on those 370. Do this for all 100 trees, average the errors. OOB score = 0.94 means 94% accuracy on untouched data."
                goodBad={[
                  { type: 'good',    label: '✅ Free validation — no CV needed' },
                  { type: 'good',    label: '✅ Very close to true test accuracy' },
                  { type: 'neutral', label: '💡 set oob_score=True in sklearn' },
                ]}
              />
              <MetricExplainer
                title="Bagging (Bootstrap Aggregating) — why it works"
                badge="Bagging"
                badgeColor="purple"
                formula="Bagging = Bootstrap + Aggregate\n\n1. Bootstrap: sample N with replacement → new dataset\n2. Train a tree on each bootstrap\n3. Aggregate: average all tree predictions"
                plain="Bagging reduces VARIANCE. A single tree is sensitive to training data — different data, very different tree. But 100 trees trained on slightly different samples each → when averaged, the quirks cancel out. Like averaging 100 noisy thermometers → smooth, accurate temperature."
                example="Tree 1 sees data points [1,3,5,7,9], predicts 6.2 for x=8. Tree 2 sees [2,3,4,8,9], predicts 5.8. Tree 3 sees [1,3,5,6,8], predicts 6.0. Forest prediction = (6.2 + 5.8 + 6.0)/3 = 6.0 — more stable!"
                goodBad={[
                  { type: 'good',    label: '✅ Dramatically reduces overfitting' },
                  { type: 'good',    label: '✅ Trees can train in PARALLEL' },
                  { type: 'neutral', label: '💡 Boosting is the alternative (sequential)' },
                ]}
              />
              <MetricExplainer
                title="Feature Importance — which variables matter?"
                badge="Feature Importance"
                badgeColor="amber"
                formula={"For each feature:\nImportance = Σ (nodes that split on feature) × (Gini reduction)\n\nNormalised so all features sum to 1.0"}
                plain="Random Forest's KILLER FEATURE. It automatically ranks your input variables by how useful they were for predictions. Features that the trees kept choosing to split on = important. Features never used = useless (consider removing!)."
                example={`In this demo: Volatility is 34% important, Size is only 4%. If you had to keep only 3 features, keep Volatility + Sector + P/E. Drop Size — it's barely helping!`}
                goodBad={[
                  { type: 'good',    label: '✅ Automatic feature selection' },
                  { type: 'good',    label: '✅ Actionable business insights' },
                  { type: 'neutral', label: '💡 model.feature_importances_ in sklearn' },
                  { type: 'bad',     label: '❌ Biased toward high-cardinality features' },
                ]}
              />
              <MetricExplainer
                title="n_estimators — how many trees to use?"
                badge="n_estimators"
                badgeColor="blue"
                value={trees}
                formula="Accuracy improves, then plateaus around 100–200 trees"
                plain="More trees = more stable predictions, but diminishing returns. Going from 10→100 trees: big gain. Going from 100→1000: tiny gain, much slower. Sweet spot is usually 100–200 for most problems."
                example="1 tree: 75% accuracy, ±8% variance. 10 trees: 85% acc, ±3% var. 100 trees: 88% acc, ±0.5% var. 500 trees: 88.2% acc, ±0.3% var. Past 100, you're just wasting compute."
                goodBad={[
                  { type: 'good',    label: '✅ 100 trees covers most cases' },
                  { type: 'neutral', label: '💡 Use OOB score to find optimum' },
                  { type: 'bad',     label: '❌ >500 trees: expensive, tiny gains' },
                ]}
              />
            </div>

            {/* Feature importance chart */}
            <div className="mt-4 bg-white rounded-xl border border-purple-100 p-4">
              <p className="text-xs font-bold text-gray-600 mb-3">📊 Example Feature Importance for this model:</p>
              <div className="space-y-1.5">
                {featImportances.map(f => (
                  <div key={f.feat} className="flex items-center gap-2">
                    <span className="text-xs w-24 text-gray-600 font-semibold">{f.feat}</span>
                    <div className="flex-1 h-5 bg-gray-100 rounded overflow-hidden">
                      <div className="h-full bg-purple-500 rounded flex items-center justify-end pr-2"
                        style={{ width: `${f.imp * 100}%` }}>
                        <span className="text-[10px] text-white font-bold">{(f.imp * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ExpandableMetrics>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
              <XAxis dataKey="idx" hide />
              <YAxis tick={{ fontSize: 11 }} label={{ value: 'Return %', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Area dataKey="upper" stroke="none" fill="rgba(0,198,174,.12)" stackId="1" />
              <Area dataKey="lower" stroke="none" fill="rgba(248,248,252,1)"  stackId="1" />
              <Line dataKey="actual" stroke="rgba(108,71,255,.4)" strokeWidth={1.5} dot={false} type="monotone" name="Actual" />
              <Line dataKey="pred"   stroke="#00c6ae"              strokeWidth={2.5} dot={false} type="monotone" name="RF Prediction" />
            </AreaChart>
          </ResponsiveContainer>
          <p className="text-xs text-center text-gray-400 mt-1">Shaded band = confidence. Narrower with more trees!</p>
        </div>
      </div>
    </div>
  )
}
