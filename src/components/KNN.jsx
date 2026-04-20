// src/components/KNN.jsx
// Interactive KNN with full distance / K / curse-of-dimensionality explanations

import { useRef, useEffect, useState, useCallback } from 'react'
import {
  Slider, ELI5Toggle, Annotation,
  MetricCard, MetricExplainer, ExpandableMetrics
} from './UI'

const INITIAL_DATA = [
  {x:.15,y:.3,cls:0},{x:.25,y:.25,cls:0},{x:.2,y:.4,cls:0},{x:.1,y:.45,cls:0},
  {x:.3,y:.15,cls:0},{x:.12,y:.2,cls:0},{x:.22,y:.55,cls:0},{x:.35,y:.3,cls:0},
  {x:.18,y:.62,cls:0},{x:.28,y:.45,cls:0},{x:.08,y:.5,cls:0},{x:.4,y:.2,cls:0},
  {x:.7,y:.6,cls:1},{x:.8,y:.7,cls:1},{x:.75,y:.5,cls:1},{x:.65,y:.75,cls:1},
  {x:.85,y:.55,cls:1},{x:.9,y:.8,cls:1},{x:.6,y:.65,cls:1},{x:.78,y:.8,cls:1},
  {x:.72,y:.42,cls:1},{x:.88,y:.45,cls:1},{x:.65,y:.85,cls:1},{x:.82,y:.9,cls:1},
]

function knnClassify(fx, fy, k, data) {
  const sorted = [...data]
    .map(p => ({ ...p, d: Math.sqrt((p.x - fx) ** 2 + (p.y - fy) ** 2) }))
    .sort((a, b) => a.d - b.d)
  const kNearest = sorted.slice(0, k)
  const votes    = kNearest.reduce((acc, p) => { acc[p.cls] = (acc[p.cls] || 0) + 1; return acc }, {})
  const cls      = +Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]
  return { cls, neighbors: kNearest, votes }
}

export function KNN() {
  const canvasRef  = useRef(null)
  const [k, setK]  = useState(3)
  const [newPoint, setNewPoint] = useState(null)
  const [result,   setResult]   = useState(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width, H = canvas.height

    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(248,248,252,.97)'
    ctx.fillRect(0, 0, W, H)

    for (let px = 0; px < W; px += 12) {
      for (let py = 0; py < H; py += 12) {
        const { cls } = knnClassify(px / W, py / H, k, INITIAL_DATA)
        ctx.fillStyle = cls === 0 ? 'rgba(59,130,246,.06)' : 'rgba(239,68,68,.06)'
        ctx.fillRect(px, py, 12, 12)
      }
    }

    INITIAL_DATA.forEach(p => {
      ctx.beginPath()
      ctx.arc(p.x * W, p.y * H, 7, 0, Math.PI * 2)
      ctx.fillStyle = p.cls === 0 ? 'rgba(59,130,246,.85)' : 'rgba(239,68,68,.85)'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1.5
      ctx.stroke()
    })

    if (newPoint) {
      const { x, y, cls, neighbors } = newPoint
      ctx.setLineDash([4, 3])
      neighbors.forEach(n => {
        ctx.beginPath()
        ctx.moveTo(x * W, y * H)
        ctx.lineTo(n.x * W, n.y * H)
        ctx.strokeStyle = 'rgba(240,165,0,.55)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      })
      ctx.setLineDash([])

      ctx.beginPath()
      ctx.arc(x * W, y * H, 12, 0, Math.PI * 2)
      ctx.fillStyle = cls === 0 ? 'rgba(59,130,246,.9)' : 'rgba(239,68,68,.9)'
      ctx.fill()
      ctx.strokeStyle = '#f0a500'
      ctx.lineWidth = 3
      ctx.stroke()

      ctx.fillStyle = '#fff'
      ctx.font = 'bold 11px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('?', x * W, y * H)
    }
  }, [k, newPoint])

  useEffect(() => { draw() }, [draw])

  const handleClick = (e) => {
    const canvas = canvasRef.current
    const rect   = canvas.getBoundingClientRect()
    const scaleX = canvas.width  / rect.width
    const scaleY = canvas.height / rect.height
    const fx = (e.clientX - rect.left) * scaleX / canvas.width
    const fy = (e.clientY - rect.top)  * scaleY / canvas.height

    const { cls, neighbors, votes } = knnClassify(fx, fy, k, INITIAL_DATA)
    setNewPoint({ x: fx, y: fy, cls, neighbors })
    setResult({ cls, votes, dists: neighbors.map(n => n.d) })
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-semibold text-purple-600 uppercase tracking-widest mb-1">🍕 Food Preference Classifier</p>
          <h3 className="text-xl font-bold mb-3">Click the canvas to classify!</h3>
          <p className="text-gray-500 text-sm mb-4 leading-relaxed">
            <span className="text-blue-600 font-semibold">Blue = spicy food lover 🌶️</span> ·
            <span className="text-red-500 font-semibold"> Red = sweet food lover 🍰</span>
            <br />Click anywhere — KNN looks at your K nearest neighbours and takes a vote!
          </p>

          <ELI5Toggle>
            Imagine you move to a new city. You look at your K closest neighbours — if most of them are pizza lovers,
            KNN assumes you're a pizza lover too! It literally just <strong>counts who's nearby</strong>. 🍕🏘️
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="K (neighbours to inspect)" min={1} max={9} step={2} value={k} onChange={setK} />
          </div>

          {result ? (
            <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
              <div className={`text-2xl font-extrabold mb-1 ${result.cls === 0 ? 'text-blue-600' : 'text-red-500'}`}>
                {result.cls === 0 ? '🌶️ Spicy Food Lover' : '🍰 Sweet Food Lover'}
              </div>
              <div className="text-sm text-gray-500">
                Votes: {Object.entries(result.votes).map(([c, v]) => (
                  <span key={c} className={`font-bold mr-3 ${+c === 0 ? 'text-blue-600' : 'text-red-500'}`}>
                    {+c === 0 ? '🌶️' : '🍰'} {v}/{k}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Avg distance to {k} nearest: {(result.dists.reduce((a,v)=>a+v,0)/k).toFixed(3)}
              </p>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-4 mt-3 text-gray-400 text-sm">
              👆 Click anywhere on the canvas to classify a new point!
            </div>
          )}

          <Annotation>
            <strong>Key rule:</strong> K must be ODD for binary classification to avoid ties.
            Larger K = smoother decision boundary. Smaller K = more detailed but noisy.
          </Annotation>

          <ExpandableMetrics label="Understand K, Distance Metrics, and the Curse of Dimensionality">
            <div className="grid grid-cols-1 gap-3">

              <MetricExplainer
                title="K — the number of neighbours to consult"
                badge="K (hyperparameter)"
                badgeColor="purple"
                value={k}
                formula={"Prediction = majority class among K nearest points\n\nK=1: uses ONLY the single closest point\nK=n: uses the majority class of ENTIRE dataset"}
                plain="K controls the smoothness of decision boundaries. Small K (1-3) = jagged boundary, sensitive to noise, high variance. Large K (20+) = very smooth boundary, might miss detail, high bias. The classic bias-variance tradeoff. Always use ODD K for binary classification to avoid 50/50 ties!"
                example="K=1: a single outlier can completely flip your prediction. K=5: 3 out of 5 neighbours decide — one noisy point can't dominate. K=n (total points): always predicts the majority class — useless! Rule of thumb: start with K = √n where n is your sample size."
                goodBad={[
                  { type: 'good',    label: '✅ Use K = √n as starting point' },
                  { type: 'good',    label: '✅ Always use ODD K for binary classification' },
                  { type: 'neutral', label: '💡 Tune K with cross-validation' },
                  { type: 'bad',     label: '❌ K=1 usually overfits' },
                ]}
              />

              <MetricExplainer
                title="Euclidean Distance — how KNN measures 'nearness'"
                badge="Euclidean Distance"
                badgeColor="teal"
                formula={"d(A, B) = √( Σ(Aᵢ − Bᵢ)² )\n\nFor 2D: d = √((x₁−x₂)² + (y₁−y₂)²)\n\nJust the Pythagorean theorem extended to N dimensions!"}
                plain="Straight-line distance between two points in space. Same formula you learned in school — a² + b² = c². KNN computes this distance to every training point, sorts them, picks the K smallest. Other distance metrics exist (Manhattan, Minkowski, Cosine) for different kinds of data."
                example="Point A (2,3) and B (5,7): distance = √((5-2)² + (7-3)²) = √(9+16) = √25 = 5. In your food preferences canvas, if you click at (0.5, 0.5), KNN measures distance to all 24 training points and picks the closest K."
                goodBad={[
                  { type: 'good',    label: '✅ Intuitive, well-understood' },
                  { type: 'good',    label: '✅ Works great for physical distances' },
                  { type: 'bad',     label: '❌ Sensitive to feature SCALES — always normalise!' },
                  { type: 'neutral', label: '💡 Manhattan distance = Σ|Aᵢ − Bᵢ| (for grid-like data)' },
                ]}
              />

              <MetricExplainer
                title="Feature Scaling — THE critical pre-step for KNN"
                badge="Scaling (StandardScaler)"
                badgeColor="amber"
                formula={"Standardised value = (x − μ) / σ\n\nwhere μ = mean, σ = standard deviation\n\nAll features end up with mean=0, std=1"}
                plain="KNN is DEEPLY affected by feature scales. If 'salary' ranges 20,000-200,000 and 'age' ranges 25-65, salary will dominate distance calculations 1000×. Scaling puts all features on equal footing. THIS IS THE #1 MISTAKE with KNN — always scale first!"
                example="Without scaling: distance between (30yrs, $50K) and (32yrs, $51K) ≈ 1000 (dominated by salary diff). After standardising: distance ≈ 0.3 — age and salary contribute equally. Suddenly neighbours are actually similar people!"
                goodBad={[
                  { type: 'bad',     label: '❌ NO scaling = KNN predictions are garbage' },
                  { type: 'good',    label: '✅ Always use StandardScaler before KNN' },
                  { type: 'neutral', label: '💡 Alternative: MinMaxScaler (0 to 1 range)' },
                ]}
              />

              <MetricExplainer
                title="Curse of Dimensionality — KNN's Achilles heel"
                badge="Curse of Dimensionality"
                badgeColor="red"
                formula="As dimensions ↑, distance between points becomes uniformly LARGE.\n\nIn 100D, nearest and farthest neighbour have almost same distance!"
                plain="KNN works great in 2D, OK in 10D, catastrophically bad in 1000D. As features increase, all points become equidistant from each other — the concept of 'nearest neighbour' loses meaning. This is WHY we need dimensionality reduction (PCA) or feature selection before KNN on high-dim data."
                example="In 2D (our canvas): clear nearest neighbours exist. In 3D: still pretty good. In 100D (like pixel data): a new point is approximately the same distance from ALL training points. KNN devolves into random guessing."
                goodBad={[
                  { type: 'good',    label: '✅ KNN best for < 10 features' },
                  { type: 'bad',     label: '❌ Avoid KNN with >100 features without reduction' },
                  { type: 'neutral', label: '💡 Use PCA to reduce dimensions first' },
                ]}
              />

              <MetricExplainer
                title="Lazy Learner — no training, but slow prediction"
                badge="Lazy Learning"
                badgeColor="blue"
                formula="Training: just store the data (O(1))\nPrediction: compute distance to ALL training points (O(n))"
                plain="KNN is unique: it doesn't 'train' in the traditional sense. It just memorises all training data. All the work happens at PREDICTION time — compute distance to every training point, sort, pick top K. This means: fast training, slow prediction. Opposite of neural nets (slow training, fast prediction)."
                example="Train on 100,000 samples → instant (just stored). Predict 1 new sample → compute 100,000 distances, sort them. For a real-time app predicting 1000 requests/sec, KNN becomes the bottleneck. Use tree-based index (KD-tree, Ball-tree) to speed up."
                goodBad={[
                  { type: 'good',    label: '✅ No training time — instant model updates' },
                  { type: 'bad',     label: '❌ Slow prediction on large datasets' },
                  { type: 'neutral', label: '💡 Use KDTree or BallTree for speedup' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          <canvas ref={canvasRef} width={360} height={320} onClick={handleClick}
            className="rounded-xl border border-purple-100 cursor-crosshair w-full"
            style={{ maxWidth: 380 }}
            aria-label="KNN interactive classification canvas" />
          <p className="text-xs text-center text-gray-400 mt-2">
            Shaded regions show the decision boundary for K={k}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <MetricCard value={INITIAL_DATA.length} label="Training Points" hint="stored in memory" />
            <MetricCard value={k} label="K value" hint="voting pool size" color="teal" />
          </div>
        </div>
      </div>
    </div>
  )
}
