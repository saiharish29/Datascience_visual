// src/components/AdvancedConcepts.jsx
// Gradient Descent, K-Means Clustering, Regularisation (L1/L2)

import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import {
  LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, AreaChart, Area
} from 'recharts'
import { ELI5Toggle, Annotation, Slider, MetricCard, BigNumber, MetricExplainer, ExpandableMetrics } from './UI'

/* ═══════════════════════════════════════════════
   GRADIENT DESCENT
═══════════════════════════════════════════════ */
// Loss surface: L(w) = (w-3)^2 + 0.5*sin(4w) for visual interest
const lossFunc = w => (w - 3) ** 2 + 0.6 * Math.sin(3.5 * w) + 0.5
const lossDeriv = w => 2 * (w - 3) + 0.6 * 3.5 * Math.cos(3.5 * w)

const surfaceData = Array.from({ length: 80 }, (_, i) => {
  const w = -1 + i * 0.1
  return { w: +w.toFixed(2), loss: +lossFunc(w).toFixed(3) }
})

export function GradientDescent() {
  const [lr,       setLr]       = useState(15) // 1–50 → 0.01–0.5
  const [steps,    setSteps]    = useState(20)
  const [startW,   setStartW]   = useState(-5)  // -10 to 60 → -1 to 6

  const learningRate = lr / 100
  const startWeight  = startW / 10 - 1

  const path = useMemo(() => {
    const points = [{ step: 0, w: startWeight, loss: +lossFunc(startWeight).toFixed(3) }]
    let w = startWeight
    for (let i = 1; i <= steps; i++) {
      const grad = lossDeriv(w)
      w = w - learningRate * grad
      w = Math.max(-1.2, Math.min(7, w))
      points.push({ step: i, w: +w.toFixed(3), loss: +lossFunc(w).toFixed(3) })
    }
    return points
  }, [lr, steps, startWeight])

  const finalLoss    = path[path.length - 1].loss
  const finalW       = path[path.length - 1].w
  const converged    = Math.abs(finalW - 3) < 0.3
  const diverged     = finalLoss > lossFunc(startWeight) * 1.5
  const status       = diverged ? '🔴 Diverged!' : converged ? '🟢 Converged!' : '🟡 Still moving…'

  return (
    <div>
      <ELI5Toggle>
        Imagine you're blindfolded on a hilly mountain. You want to reach the lowest valley.
        Each step, you feel which direction is downhill and take a step that way.
        The <strong>learning rate</strong> is how big your steps are. Too big = you overshoot and bounce around.
        Too small = takes forever. Just right = you smoothly reach the bottom! ⛰️
      </ELI5Toggle>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <Slider label="Learning Rate" min={1} max={50} value={lr} onChange={setLr} />
          <p className="text-xs text-gray-400 -mt-2 mb-3">
            {learningRate.toFixed(2)} — {lr < 10 ? '🐢 Very slow' : lr < 25 ? '✅ Good range' : '⚡ Too fast — may diverge!'}
          </p>
          <Slider label="Steps (iterations)" min={5} max={60} value={steps} onChange={setSteps} />
          <Slider label="Starting Weight" min={-10} max={60} value={startW} onChange={setStartW} />

          <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
            <div className="flex gap-5">
              <BigNumber value={finalLoss.toFixed(3)} label="Final Loss" color={diverged ? 'text-red-500' : converged ? 'text-green-600' : 'text-yellow-600'} />
              <BigNumber value={finalW.toFixed(2)} label="Final Weight" color="text-purple-600" />
            </div>
            <div className="mt-2 text-sm font-semibold">{status}</div>
          </div>

          <Annotation>
            The <strong>optimal weight</strong> is ≈3.0 (minimum loss). Try learning rate 0.30 — watch it bounce.
            Try 0.05 — watch it crawl. Sweet spot around 0.10–0.15. This is exactly what neural networks do with backpropagation!
          </Annotation>

          <ExpandableMetrics label="Gradient, Learning Rate, Convergence — the full picture">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="Gradient — the 'downhill direction' signal"
                badge="Gradient (∇)"
                badgeColor="purple"
                formula={"For loss L(w):\n∇L/∇w = slope at current weight w\n\nNegative gradient = direction of STEEPEST DECREASE\n(always go DOWN the loss curve!)"}
                plain="The gradient is a vector (list of numbers) pointing in the direction of STEEPEST INCREASE of the loss. To MINIMISE loss, we go the opposite way — hence 'gradient descent'. In simple terms: at each weight position, calculate slope, step downhill."
                example="Loss at w=5 is 10. Slope (gradient) = +4 (loss increasing to the right). To decrease loss, go LEFT: new_w = 5 − (0.1 × 4) = 4.6. At w=4.6, loss = 8. Progress!"
                goodBad={[
                  { type: 'good',    label: '✅ Automated via autograd in TF/PyTorch' },
                  { type: 'neutral', label: '💡 Stochastic GD uses gradient on 1 sample (noisy but fast)' },
                ]}
              />
              <MetricExplainer
                title="Convergence — when to stop training"
                badge="Convergence"
                badgeColor="teal"
                formula={"Converged when: |loss(t) − loss(t−1)| < threshold\n\nor: gradient magnitude ≈ 0"}
                plain="Convergence = the loss has stopped decreasing meaningfully. You've reached (or are near) the minimum. Further iterations won't help. Detect via: loss plateauing, gradient close to zero, or validation loss starting to increase (early stopping)."
                example="Loss at epoch 10: 0.45. Epoch 11: 0.44. Epoch 50: 0.23. Epoch 100: 0.228. Epoch 200: 0.226. Converged! Stopping earlier wastes minimal performance but saves 10× time."
                goodBad={[
                  { type: 'good',    label: '✅ Use early stopping to save compute' },
                  { type: 'bad',     label: '❌ Stuck in local minimum? Try different init' },
                ]}
              />
              <MetricExplainer
                title="GD variants: Batch vs Stochastic vs Mini-batch"
                badge="GD Variants"
                badgeColor="amber"
                formula={"Batch GD: gradient on ALL data (slow, stable)\nStochastic GD: gradient on 1 sample (fast, noisy)\nMini-batch GD: gradient on 32-256 samples (best of both)"}
                plain="In practice we use MINI-BATCH gradient descent — compute gradient on small groups (32, 64, 128 samples) rather than all data or single samples. Balances speed with stability. Adam is a popular adaptive variant that automatically tunes learning rate per parameter."
                example="10,000 training samples. Batch GD: 1 update per epoch (10K samples processed). SGD: 10K updates per epoch (1 at a time, noisy). Mini-batch (size 32): 313 updates per epoch. Mini-batch wins in practice."
                goodBad={[
                  { type: 'good',    label: '✅ Adam optimiser is usually best default' },
                  { type: 'neutral', label: '💡 batch_size=32 is a common starting point' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          {/* Loss surface with descent path */}
          <p className="text-xs font-bold text-gray-500 mb-2">Loss surface — ball rolls toward minimum</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart margin={{ top: 10, right: 15, bottom: 20, left: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="w" type="number" domain={[-1.2, 7]}
                  label={{ value: 'Weight (w)', position: 'insideBottom', offset: -10, fontSize: 10 }}
                  tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} label={{ value: 'Loss', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <Tooltip formatter={(v) => v.toFixed(3)} />
                {/* Loss surface */}
                <Line data={surfaceData} dataKey="loss" stroke="rgba(108,71,255,.3)" strokeWidth={2} dot={false} type="monotone" name="Loss surface" />
                {/* Descent path */}
                <Line data={path} dataKey="loss" stroke="#f0a500" strokeWidth={2} dot={{ r: 4, fill: '#f0a500' }} type="linear" name="Descent path" connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Loss over steps */}
          <p className="text-xs font-bold text-gray-500 mt-4 mb-1">Loss decreasing over steps</p>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={path} margin={{ top: 3, right: 10, bottom: 5, left: 0 }}>
                <XAxis dataKey="step" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip formatter={(v) => v.toFixed(3)} />
                <Area dataKey="loss" stroke="#6c47ff" fill="rgba(108,71,255,.1)" strokeWidth={2} name="Loss" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   K-MEANS CLUSTERING
═══════════════════════════════════════════════ */
function randomCentroids(k, data) {
  const shuffled = [...data].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, k).map(d => ({ x: d.x, y: d.y }))
}

function assignClusters(data, centroids) {
  return data.map(d => {
    const dists = centroids.map((c, i) => ({
      i, dist: Math.sqrt((d.x - c.x) ** 2 + (d.y - c.y) ** 2)
    }))
    return { ...d, cluster: dists.sort((a, b) => a.dist - b.dist)[0].i }
  })
}

function updateCentroids(assigned, k) {
  return Array.from({ length: k }, (_, i) => {
    const pts = assigned.filter(d => d.cluster === i)
    if (pts.length === 0) return { x: Math.random() * 10, y: Math.random() * 10 }
    return {
      x: +(pts.reduce((s, d) => s + d.x, 0) / pts.length).toFixed(2),
      y: +(pts.reduce((s, d) => s + d.y, 0) / pts.length).toFixed(2),
    }
  })
}

// Generate 3-cluster dataset
const BASE_DATA = [
  ...Array.from({ length: 30 }, () => ({ x: +(1 + Math.random() * 2.5).toFixed(2), y: +(1 + Math.random() * 2.5).toFixed(2) })),
  ...Array.from({ length: 30 }, () => ({ x: +(6 + Math.random() * 2.5).toFixed(2), y: +(1 + Math.random() * 2.5).toFixed(2) })),
  ...Array.from({ length: 30 }, () => ({ x: +(3.5 + Math.random() * 2.5).toFixed(2), y: +(6 + Math.random() * 2.5).toFixed(2) })),
]

const CLUSTER_COLORS = ['#6c47ff', '#f0a500', '#00c6ae', '#ef4444', '#22c55e']

export function KMeansClustering() {
  const [k,        setK]        = useState(3)
  const [step,     setStep]     = useState(0)
  const [history,  setHistory]  = useState([])

  const reset = useCallback(() => {
    const centroids = randomCentroids(k, BASE_DATA)
    const assigned  = assignClusters(BASE_DATA, centroids)
    setHistory([{ centroids, assigned }])
    setStep(0)
  }, [k])

  useEffect(() => { reset() }, [k])

  const iterate = () => {
    const current   = history[step]
    const newCentroids = updateCentroids(current.assigned, k)
    const newAssigned  = assignClusters(BASE_DATA, newCentroids)
    const nextHistory  = [...history.slice(0, step + 1), { centroids: newCentroids, assigned: newAssigned }]
    setHistory(nextHistory)
    setStep(step + 1)
  }

  const current = history[step] || { centroids: [], assigned: [] }

  // WCSS (within-cluster sum of squares)
  const wcss = current.centroids.length > 0
    ? current.assigned.reduce((sum, d) => {
        const c = current.centroids[d.cluster]
        return c ? sum + (d.x - c.x) ** 2 + (d.y - c.y) ** 2 : sum
      }, 0).toFixed(1)
    : '—'

  return (
    <div>
      <ELI5Toggle>
        Imagine scattering M&Ms of different colours on the floor, then grouping them by colour WITHOUT looking at the
        colours — just by where they're sitting. K-Means starts with K random "centre" guesses, assigns each point to
        the nearest centre, moves centres to the middle of their group, and repeats. Eventually the groups stabilise! 🍬
      </ELI5Toggle>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <Slider label="Number of Clusters (K)" min={2} max={5} value={k} onChange={setK} />

          <div className="flex gap-3 mt-3">
            <button onClick={reset}
              className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-all border border-gray-200">
              🔄 Reset
            </button>
            <button onClick={iterate}
              className="px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 transition-all">
              ▶ Step {step + 1}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <MetricCard value={`Step ${step}`} label="Iterations" />
            <MetricCard value={wcss}           label="WCSS (lower = better)" color="teal" />
          </div>

          <Annotation>
            Each click of <strong>Step</strong> runs one iteration: assign points → move centroids.
            Watch WCSS decrease as clusters tighten. Stop when centroids stop moving — that's convergence!
          </Annotation>

          <ExpandableMetrics label="Centroids, WCSS, Elbow Method — full K-Means breakdown">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="Centroid — the 'centre of gravity' of a cluster"
                badge="Centroid"
                badgeColor="purple"
                formula={"centroid = mean of all points in the cluster\n\ncentroid_x = Σxᵢ / n\ncentroid_y = Σyᵢ / n"}
                plain="The centroid is the average position of all points in a cluster. K-Means works by: (1) assign each point to nearest centroid, (2) move each centroid to average of its assigned points. Repeat until centroids stop moving. Each centroid represents the cluster's 'identity'."
                example="Cluster has 3 points: (1,2), (3,4), (5,6). Centroid = (mean(1,3,5), mean(2,4,6)) = (3, 4). In customer segmentation, this centroid might represent 'the typical customer' of that segment."
                goodBad={[
                  { type: 'good',    label: '✅ Centroid = useful summary of cluster' },
                  { type: 'bad',     label: '❌ Sensitive to outliers (pulled by extremes)' },
                ]}
              />
              <MetricExplainer
                title="WCSS — Within-Cluster Sum of Squares"
                badge="WCSS (Inertia)"
                badgeColor="teal"
                formula={"WCSS = Σ Σ (xᵢ − centroid_k)²\n       k  i∈k\n\nSum of squared distances from each point to its cluster's centroid"}
                plain="WCSS measures how 'tight' your clusters are. Lower = points are close to their centroids = tight, well-defined clusters. As K increases, WCSS ALWAYS decreases (more clusters = shorter distances). The trick is finding the K where extra clusters stop helping much."
                example="K=1: all points in one blob, WCSS = 500 (huge). K=3: WCSS = 80 (big improvement). K=4: WCSS = 60 (small improvement). K=5: WCSS = 55 (tiny). Past K=4, diminishing returns → K=4 is the answer."
                goodBad={[
                  { type: 'good',    label: '✅ Always decreases with more K' },
                  { type: 'neutral', label: '💡 Also called "inertia" in sklearn' },
                ]}
              />
              <MetricExplainer
                title="Elbow Method — how to pick the right K"
                badge="Elbow Method"
                badgeColor="amber"
                formula={"Plot WCSS vs K for K = 1, 2, 3, ... 10\n\nFind the 'elbow' — where the curve bends and improvements slow down"}
                plain="The standard way to choose K. Run K-Means for K=1 through 10. Plot WCSS. The curve drops steeply at first, then flattens. The 'elbow' (the kink point) is the right K. It's where adding more clusters stops giving meaningful WCSS reduction."
                example="K=1: WCSS=500. K=2: 200. K=3: 100. K=4: 90. K=5: 85. Curve drops dramatically from 1→3, then flattens. Elbow is at K=3 or 4. Pick the lower (simpler is better if similar)."
                goodBad={[
                  { type: 'good',    label: '✅ Simple, visual, intuitive' },
                  { type: 'bad',     label: '❌ Sometimes elbow is unclear' },
                  { type: 'neutral', label: '💡 Alternative: Silhouette score, Gap statistic' },
                ]}
              />
              <MetricExplainer
                title="K-Means Limitations — when it fails"
                badge="Limitations"
                badgeColor="red"
                formula="K-Means assumes clusters are: spherical, similar size, similar density"
                plain="K-Means is simple and fast but has assumptions that often break in real data. It will produce SPHERICAL clusters even if true clusters are elongated. It struggles with varying densities. Use DBSCAN for weird shapes, Gaussian Mixture for elongated clusters."
                example="Two moon-shaped clusters (half-circles)? K-Means fails badly — splits them wrong. DBSCAN handles this perfectly. Dense cluster next to sparse cluster? K-Means merges them incorrectly."
                goodBad={[
                  { type: 'good',    label: '✅ Fast, simple, good default' },
                  { type: 'bad',     label: '❌ Assumes spherical clusters' },
                  { type: 'neutral', label: '💡 Try DBSCAN for non-spherical clusters' },
                ]}
              />
            </div>
          </ExpandableMetrics>

          {/* Cluster colour legend */}
          <div className="flex flex-wrap gap-2 mt-3">
            {Array.from({ length: k }, (_, i) => (
              <span key={i} className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="w-3 h-3 rounded-full" style={{ background: CLUSTER_COLORS[i] }} />
                Cluster {i + 1}
              </span>
            ))}
            <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
              <span className="w-3 h-3 rounded" style={{ background: '#000', transform: 'rotate(45deg)' }} />
              Centroid
            </span>
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 15, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
              <XAxis dataKey="x" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
              <YAxis dataKey="y" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              {/* Data points */}
              <Scatter name="Points" data={current.assigned}>
                {current.assigned.map((d, i) => (
                  <Cell key={i} fill={CLUSTER_COLORS[d.cluster] || '#6b7280'} fillOpacity={0.7} />
                ))}
              </Scatter>
              {/* Centroids — rendered as larger markers */}
              <Scatter
                name="Centroids"
                data={current.centroids.map((c, i) => ({ ...c, cluster: i }))}
                shape={(props) => {
                  const { cx, cy, payload } = props
                  return (
                    <polygon
                      points={`${cx},${cy-10} ${cx+9},${cy+6} ${cx-9},${cy+6}`}
                      fill={CLUSTER_COLORS[payload.cluster]}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  )
                }}
              />
            </ScatterChart>
          </ResponsiveContainer>
          <p className="text-xs text-center text-gray-400 mt-1">
            ▲ = centroids · dots = data points coloured by assigned cluster
          </p>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   REGULARISATION (L1 / L2)
═══════════════════════════════════════════════ */
export function Regularisation() {
  const [lambda,   setLambda]   = useState(0)  // 0–100 → 0.0–2.0
  const [regType,  setRegType]  = useState('L2')

  const lam = lambda / 50  // 0–2.0

  // Simulate polynomial fit coefficients shrinking under regularisation
  const coeffs = useMemo(() => {
    const raw = [12, -8, 5, -3, 1.5, -0.8]  // unregularised high-degree polynomial
    const shrink = regType === 'L1'
      ? c => Math.sign(c) * Math.max(0, Math.abs(c) - lam * 2)  // Lasso → zeros out small coeffs
      : c => c / (1 + lam * 1.5)                                  // Ridge → shrinks uniformly
    return raw.map(shrink)
  }, [lambda, regType])

  const trainScore = Math.round(99 - lambda * 0.1)
  const testScore  = Math.round(Math.min(95, 70 + lambda * 0.5 - Math.max(0, lambda - 60) * 0.3))
  const zeroedOut  = coeffs.filter(c => Math.abs(c) < 0.01).length

  const coeffData = coeffs.map((v, i) => ({ name: `w${i}`, value: +v.toFixed(3) }))

  return (
    <div>
      <ELI5Toggle>
        Imagine you're writing a recipe (the model). Overfitting = using 50 exotic spices (features) to match training meals exactly.
        Regularisation adds a <strong>penalty</strong> for using too many spices. L2 (Ridge) makes all spices smaller.
        L1 (Lasso) throws some spices OUT entirely. The result is a simpler, more general recipe! 🧂
      </ELI5Toggle>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <div className="flex gap-2 mb-4">
            {['L1 (Lasso)', 'L2 (Ridge)'].map(t => {
              const id = t.split(' ')[0]
              return (
                <button key={id} onClick={() => setRegType(id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                    regType === id
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-purple-400'
                  }`}>
                  {t}
                </button>
              )
            })}
          </div>

          <Slider label={`Lambda (λ) — regularisation strength: ${lam.toFixed(2)}`}
            min={0} max={100} value={lambda} onChange={setLambda} />

          <div className="grid grid-cols-2 gap-3 mt-3">
            <MetricCard value={`${trainScore}%`} label="Train Score" color="purple" />
            <MetricCard value={`${testScore}%`}  label="Test Score"  color="teal"   />
          </div>

          {regType === 'L1' && zeroedOut > 0 && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
              ✂️ <strong>Lasso zeroed out {zeroedOut} coefficient(s)</strong> — automatic feature selection!
              This is the key advantage of L1 over L2.
            </div>
          )}

          <Annotation>
            {regType === 'L2'
              ? 'Ridge (L2) penalises large weights² — all coefficients shrink but none reach exactly zero. Best when all features are useful.'
              : 'Lasso (L1) penalises |weight| — small coefficients become exactly zero. Built-in feature selection. Best when few features are truly important.'}
          </Annotation>

          <ExpandableMetrics label="L1 vs L2 — the complete formula comparison">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="L2 Regularisation (Ridge) — shrinks all weights"
                badge="L2 (Ridge)"
                badgeColor="teal"
                formula={"New Loss = Original Loss + λ × Σwᵢ²\n\nThe penalty is: λ (lambda) × sum of SQUARED weights\nHigher λ = stronger penalty = smaller weights"}
                plain="L2 adds a penalty proportional to the SQUARE of each weight. This penalises large weights heavily but doesn't drive any to exactly zero — they just get smaller. Result: all features stay in the model but none dominate. Good when you believe all features are somewhat useful."
                example={`Without L2: weights = [12, -8, 5, 0.1] → overfit.\nWith L2 (λ=${lam.toFixed(1)}): weights = [5, -4, 2.5, 0.05] → smoother, generalises.\nNotice: all weights shrunk proportionally. None are zero.`}
                goodBad={[
                  { type: 'good',    label: '✅ Good when all features matter somewhat' },
                  { type: 'good',    label: '✅ Always has a closed-form solution' },
                  { type: 'bad',     label: '❌ Doesn\'t do feature selection' },
                  { type: 'neutral', label: '💡 sklearn: Ridge(alpha=1.0)' },
                ]}
              />
              <MetricExplainer
                title="L1 Regularisation (Lasso) — zero out useless features"
                badge="L1 (Lasso)"
                badgeColor="purple"
                formula={"New Loss = Original Loss + λ × Σ|wᵢ|\n\nThe penalty is: λ × sum of ABSOLUTE values of weights\nHigh λ drives small weights to exactly ZERO"}
                plain="L1 adds a penalty proportional to the ABSOLUTE value of each weight. The mathematical quirk: at zero, |w| has a 'corner' that makes it attractive to settle there. As λ increases, more weights snap to exactly zero. Result: AUTOMATIC FEATURE SELECTION — the model learns which features don't matter."
                example={`Without L1: 10 features, all with weights. With L1 (λ=${lam.toFixed(1)}): model zeros out 6 features → uses only 4 features. The zeros are true zeros, not tiny numbers. Simpler, more interpretable model.`}
                goodBad={[
                  { type: 'good',    label: '✅ Automatic feature selection' },
                  { type: 'good',    label: '✅ Creates sparse, interpretable models' },
                  { type: 'bad',     label: '❌ Unstable when features are correlated' },
                  { type: 'neutral', label: '💡 sklearn: Lasso(alpha=1.0)' },
                ]}
              />
              <MetricExplainer
                title="Lambda (λ, also called alpha) — regularisation strength"
                badge="Lambda (λ)"
                badgeColor="amber"
                value={lam.toFixed(2)}
                formula={"λ = 0     → no regularisation (back to original model)\nλ small → gentle shrinking\nλ large → heavy shrinking (underfitting risk)\nλ = ∞   → all weights forced to 0"}
                plain="Lambda controls HOW AGGRESSIVELY to penalise weights. Zero lambda = no regularisation = overfitting risk. Huge lambda = all weights crushed to zero = underfitting. Sweet spot found via cross-validation: try λ = [0.001, 0.01, 0.1, 1, 10] and pick the one with best CV score."
                example="λ=0.001: Train=99%, Test=72% (still overfit). λ=0.1: Train=90%, Test=87% (great!). λ=10: Train=72%, Test=70% (underfit — too much penalty). Use RidgeCV or LassoCV for automatic tuning."
                goodBad={[
                  { type: 'good',    label: '✅ Cross-validate to pick best λ' },
                  { type: 'neutral', label: '💡 Log-scale the search (0.001, 0.01, 0.1, 1)' },
                  { type: 'neutral', label: '💡 ElasticNet = L1 + L2 combined' },
                ]}
              />
              <MetricExplainer
                title="Elastic Net — combining L1 and L2"
                badge="Elastic Net"
                badgeColor="blue"
                formula={"Loss = Original + λ₁·Σ|wᵢ| + λ₂·Σwᵢ²\n\nBest of both worlds:\n• L1 does feature selection\n• L2 handles correlated features"}
                plain="When features are correlated, Lasso (L1) randomly picks one and zeros the others. That's unstable. Elastic Net combines L1 + L2 with two separate lambdas. Gets L1's feature selection AND L2's stability. The default choice for high-dimensional problems (genomics, text)."
                example="10,000 features, many correlated. Pure Lasso: picks 500 features unpredictably. Elastic Net: picks 500 consistent features across runs. sklearn: ElasticNet(l1_ratio=0.5)."
                goodBad={[
                  { type: 'good',    label: '✅ Best for high-dim correlated features' },
                  { type: 'neutral', label: '💡 l1_ratio=0 → pure Ridge, l1_ratio=1 → pure Lasso' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">Coefficient values under regularisation (λ = {lam.toFixed(2)})</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coeffData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}
                layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis type="number" tick={{ fontSize: 9 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={28} />
                <Tooltip formatter={(v) => v.toFixed(3)} />
                <Bar dataKey="value" name="Coefficient" radius={[0, 4, 4, 0]}>
                  {coeffData.map((d, i) => (
                    <Cell key={i}
                      fill={Math.abs(d.value) < 0.01 ? '#d1d5db' : d.value > 0 ? 'rgba(108,71,255,.7)' : 'rgba(239,68,68,.7)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Grey bars = zeroed out by {regType} · Increase λ to see more shrinkage
          </p>
        </div>
      </div>
    </div>
  )
}
