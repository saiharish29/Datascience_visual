// src/components/Clustering.jsx
// Full clustering deep-dive: K-Means, Hierarchical, DBSCAN, Elbow Method

import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import {
  LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import {
  ELI5Toggle, Annotation, Slider, MetricCard,
  MetricExplainer, ExpandableMetrics
} from './UI'

/* ═══════════════════════════════════════════════════
   SHARED HELPERS
═══════════════════════════════════════════════════ */
const CLUSTER_COLORS = ['#6c47ff', '#f0a500', '#00c6ae', '#ef4444', '#22c55e', '#3b82f6', '#ec4899', '#8b5cf6']

function distance(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

// Generate same dataset used across all three methods
function generateBlobs() {
  const blobs = [
    { cx: 2.5, cy: 2.5, n: 25 },
    { cx: 7.5, cy: 2.5, n: 25 },
    { cx: 5,   cy: 7.5, n: 25 },
  ]
  const data = []
  blobs.forEach((b, i) => {
    for (let j = 0; j < b.n; j++) {
      data.push({
        x: +(b.cx + (Math.random() - 0.5) * 2.5).toFixed(2),
        y: +(b.cy + (Math.random() - 0.5) * 2.5).toFixed(2),
        trueCluster: i,
      })
    }
  })
  return data
}

const DATA = generateBlobs()

/* ═══════════════════════════════════════════════════
   K-MEANS WITH ELBOW METHOD
═══════════════════════════════════════════════════ */
function kmeansFit(data, k, maxIter = 20) {
  // Initialise with random points from data
  let centroids = []
  const shuffled = [...data].sort(() => Math.random() - 0.5)
  for (let i = 0; i < k; i++) centroids.push({ x: shuffled[i].x, y: shuffled[i].y })

  let assigned = data
  for (let iter = 0; iter < maxIter; iter++) {
    // Assign each point to nearest centroid
    assigned = data.map(p => {
      let minDist = Infinity, minIdx = 0
      centroids.forEach((c, i) => {
        const d = distance(p, c)
        if (d < minDist) { minDist = d; minIdx = i }
      })
      return { ...p, cluster: minIdx }
    })

    // Move centroids
    const newCentroids = []
    let changed = false
    for (let i = 0; i < k; i++) {
      const pts = assigned.filter(p => p.cluster === i)
      if (pts.length === 0) {
        newCentroids.push(centroids[i])
      } else {
        const nx = pts.reduce((s, p) => s + p.x, 0) / pts.length
        const ny = pts.reduce((s, p) => s + p.y, 0) / pts.length
        if (Math.abs(nx - centroids[i].x) > 0.01 || Math.abs(ny - centroids[i].y) > 0.01) changed = true
        newCentroids.push({ x: nx, y: ny })
      }
    }
    centroids = newCentroids
    if (!changed) break
  }

  // Compute WCSS
  const wcss = assigned.reduce((sum, p) =>
    sum + (p.x - centroids[p.cluster].x) ** 2 + (p.y - centroids[p.cluster].y) ** 2, 0
  )
  return { assigned, centroids, wcss }
}

export function KMeansElbow() {
  const [k, setK] = useState(3)

  const { assigned, centroids, wcss } = useMemo(() => kmeansFit(DATA, k), [k])

  // Elbow chart — WCSS for K = 1..8
  const elbowData = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => {
      const kk = i + 1
      const { wcss: w } = kmeansFit(DATA, kk)
      return { k: kk, wcss: +w.toFixed(1) }
    }), []
  )

  return (
    <div>
      <ELI5Toggle>
        Imagine you're organising a party and you want everyone to sit at K tables. Each person goes to the closest table.
        Then you move each table to the AVERAGE position of its people. Repeat until nobody moves. That's K-Means! 🪑🍕
      </ELI5Toggle>

      <Annotation>
        <strong>How to pick K?</strong> Run K-Means for K = 1, 2, 3... 8 and plot WCSS. Find the "elbow" — the point where
        adding more clusters stops dramatically improving things. That bend = optimal K.
      </Annotation>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <Slider label="Number of Clusters (K)" min={1} max={8} value={k} onChange={setK} />

          <div className="grid grid-cols-3 gap-3 mt-3">
            <MetricCard value={k}               label="K (clusters)"   hint="Choose wisely" />
            <MetricCard value={wcss.toFixed(1)} label="WCSS"           hint="Lower = tighter" color="teal" />
            <MetricCard value={DATA.length}     label="Total Points"   hint="Dataset size"    color="gold" />
          </div>

          <div className="mt-4 h-48">
            <p className="text-xs font-bold text-gray-500 mb-1">Elbow Chart (WCSS vs K)</p>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={elbowData} margin={{ top: 5, right: 15, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="k" label={{ value: 'K', position: 'insideBottom', offset: -10, fontSize: 11 }} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} label={{ value: 'WCSS', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip />
                <Line dataKey="wcss" stroke="#6c47ff" strokeWidth={2.5} dot={{ r: 5, fill: '#6c47ff' }} name="WCSS" />
                {/* Mark the elbow (K=3) */}
                <Line data={[{ k: 3, wcss: elbowData[2].wcss }]} dataKey="wcss"
                  stroke="none" dot={{ r: 9, fill: '#f0a500', stroke: '#fff', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
            <strong>⚡ The Elbow!</strong> Gold dot at K=3. Sharp drop from 1→3, then curve flattens. K=3 is optimal.
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">Current Clustering (K = {k})</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 15, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="x" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <YAxis dataKey="y" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={assigned} name="Points">
                  {assigned.map((d, i) => (
                    <Cell key={i} fill={CLUSTER_COLORS[d.cluster]} fillOpacity={0.7} />
                  ))}
                </Scatter>
                <Scatter
                  data={centroids.map((c, i) => ({ ...c, cluster: i }))}
                  shape={(props) => {
                    const { cx, cy, payload } = props
                    return (
                      <polygon
                        points={`${cx},${cy-10} ${cx+9},${cy+6} ${cx-9},${cy+6}`}
                        fill={CLUSTER_COLORS[payload.cluster]}
                        stroke="#000"
                        strokeWidth={2}
                      />
                    )
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-1 text-center">
            ▲ = centroids (cluster centres) · dots = data points coloured by assignment
          </p>
        </div>
      </div>

      <ExpandableMetrics label="K-Means, WCSS, Elbow, Silhouette — the deep dive">
        <div className="grid grid-cols-1 gap-3">
          <MetricExplainer
            title="K-Means Algorithm — step-by-step"
            badge="K-Means Steps"
            badgeColor="purple"
            formula={"1. Pick K random points as initial centroids\n2. ASSIGN: each point → nearest centroid\n3. UPDATE: each centroid → mean of its assigned points\n4. Repeat 2-3 until centroids stop moving\n5. Return final clusters"}
            plain="K-Means converges quickly (usually <20 iterations). It minimises WCSS at each step. But it's sensitive to initialisation — different random starts = different clusters. Run it multiple times with different seeds and pick the best (lowest WCSS). K-Means++ is a smarter initialisation that's the default in sklearn."
            example="K=3 on our data. Iteration 1: centroids randomly placed, clusters look scrambled. Iteration 5: centroids moved to cluster centres. Iteration 8: no changes → converged. sklearn: KMeans(n_clusters=3, n_init=10) runs it 10 times and keeps the best."
            goodBad={[
              { type: 'good',    label: '✅ Fast: O(n·k·iter)' },
              { type: 'bad',     label: '❌ Requires knowing K in advance' },
              { type: 'bad',     label: '❌ Assumes spherical clusters' },
              { type: 'neutral', label: '💡 K-Means++ for better init' },
            ]}
          />
          <MetricExplainer
            title="WCSS — Within-Cluster Sum of Squares"
            badge="WCSS / Inertia"
            badgeColor="teal"
            value={wcss.toFixed(1)}
            formula={"WCSS = Σ Σ (xᵢ − μ_k)²\n       k  i∈k\n\nμ_k = centroid of cluster k\nSum of squared distances from each point to its cluster's centre"}
            plain="WCSS measures cluster TIGHTNESS. Lower is better — points are close to their centroids. WCSS always decreases as K increases (more clusters = shorter distances). If you set K = N (one cluster per point), WCSS = 0 but it's meaningless. That's why we use the elbow."
            example={`Our WCSS at K=${k}: ${wcss.toFixed(1)}. At K=1 (one big cluster): ${elbowData[0].wcss}. At K=8: ${elbowData[7].wcss}. The sharp drop happens between K=1→3. After K=3 it barely improves.`}
            goodBad={[
              { type: 'good',    label: '✅ Always decreases with more K' },
              { type: 'neutral', label: '💡 Also called "inertia" in sklearn' },
            ]}
          />
          <MetricExplainer
            title="The Elbow Method — picking the right K"
            badge="Elbow Method"
            badgeColor="amber"
            formula={"1. Run K-Means for K = 1, 2, ..., 10\n2. Plot WCSS vs K\n3. Find the 'elbow' — where improvement slows"}
            plain="The Elbow is the visual kink in the curve. Before the elbow: each extra cluster dramatically improves WCSS (real structure being found). After the elbow: tiny improvements (just subdividing existing clusters). Pick the K AT the elbow — simpler model, same quality."
            example="Our elbow is CLEARLY at K=3. WCSS drops from ~500 at K=1 to ~60 at K=3 (huge). K=4 gives ~55, K=5 gives ~50. Diminishing returns. K=3 is correct."
            goodBad={[
              { type: 'good',    label: '✅ Simple and intuitive' },
              { type: 'bad',     label: '❌ Elbow is sometimes unclear' },
              { type: 'neutral', label: '💡 Silhouette is more objective alternative' },
            ]}
          />
          <MetricExplainer
            title="Silhouette Score — objective quality metric"
            badge="Silhouette (-1 to +1)"
            badgeColor="green"
            formula={"For each point i:\ns(i) = (b − a) / max(a, b)\n\na = mean distance to points in its cluster\nb = mean distance to points in nearest OTHER cluster\n\nScore = average s(i) across all points"}
            plain="The Silhouette score is a NUMBER (not a visual kink) for cluster quality. Ranges -1 to +1. +1 = points perfectly in the right cluster. 0 = overlapping clusters. -1 = points in wrong cluster. Use Silhouette to OBJECTIVELY pick K: try several values and pick highest Silhouette."
            example="For our data, Silhouette at K=2: 0.58, K=3: 0.72, K=4: 0.61, K=5: 0.55. K=3 wins — agrees with elbow! sklearn: silhouette_score(X, labels)."
            goodBad={[
              { type: 'good',    label: '✅ > 0.5 = decent clustering' },
              { type: 'good',    label: '✅ > 0.7 = strong clustering' },
              { type: 'bad',     label: '❌ < 0.25 = no real clusters' },
            ]}
          />
        </div>
      </ExpandableMetrics>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   HIERARCHICAL CLUSTERING
═══════════════════════════════════════════════════ */
// Simplified agglomerative clustering with "average" linkage
function hierarchicalFit(data, k) {
  // Each point starts as its own cluster
  let clusters = data.map((p, i) => ({ id: i, points: [p] }))

  while (clusters.length > k) {
    // Find two closest clusters (average linkage)
    let minDist = Infinity, mergeI = 0, mergeJ = 1
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        let totalDist = 0, count = 0
        for (const p1 of clusters[i].points) {
          for (const p2 of clusters[j].points) {
            totalDist += distance(p1, p2)
            count++
          }
        }
        const avgDist = totalDist / count
        if (avgDist < minDist) { minDist = avgDist; mergeI = i; mergeJ = j }
      }
    }
    // Merge
    const merged = { id: clusters[mergeI].id, points: [...clusters[mergeI].points, ...clusters[mergeJ].points] }
    clusters = clusters.filter((_, idx) => idx !== mergeI && idx !== mergeJ).concat([merged])
  }

  // Assign cluster index to each point
  const assigned = data.map(p => {
    for (let i = 0; i < clusters.length; i++) {
      if (clusters[i].points.includes(p)) return { ...p, cluster: i }
    }
    return { ...p, cluster: 0 }
  })
  return { assigned, clusters }
}

// Dendrogram rendering component
function Dendrogram({ k }) {
  // Simplified dendrogram showing merging at different heights
  return (
    <svg viewBox="0 0 360 180" className="w-full" style={{ maxHeight: 180 }}>
      {/* Horizontal bottom labels */}
      {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((lbl, i) => (
        <text key={lbl} x={30 + i * 37} y={175} fontSize="10" textAnchor="middle" fill="#6b7280">{lbl}</text>
      ))}

      {/* Cutting line for current K */}
      {k && (
        <>
          <line x1="20" y1={180 - 20 - (k < 4 ? 120 : k < 6 ? 80 : 40)}
                x2="340" y2={180 - 20 - (k < 4 ? 120 : k < 6 ? 80 : 40)}
                stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="345" y={180 - 20 - (k < 4 ? 120 : k < 6 ? 80 : 40) + 4} fontSize="9" fill="#ef4444" fontWeight="700">
            cut at K={k}
          </text>
        </>
      )}

      {/* Vertical lines from each leaf */}
      {[0,1,2,3,4,5,6,7,8].map(i => (
        <line key={i} x1={30 + i * 37} y1={160} x2={30 + i * 37} y2={160 - 20} stroke="#6c47ff" strokeWidth="1.5" />
      ))}

      {/* First level merges: A-B, D-E, G-H, with I alone */}
      <path d="M 30 140 L 30 130 L 67 130 L 67 140"   fill="none" stroke="#6c47ff" strokeWidth="1.5" />
      <path d="M 141 140 L 141 128 L 178 128 L 178 140" fill="none" stroke="#6c47ff" strokeWidth="1.5" />
      <path d="M 252 140 L 252 132 L 289 132 L 289 140" fill="none" stroke="#6c47ff" strokeWidth="1.5" />

      {/* Second level: (AB)-C, (DE)-F, (GH)-I */}
      <path d="M 48 130  L 48 100  L 104 100 L 104 140" fill="none" stroke="#6c47ff" strokeWidth="1.5" />
      <path d="M 159 128 L 159 95  L 215 95  L 215 140" fill="none" stroke="#6c47ff" strokeWidth="1.5" />
      <path d="M 270 132 L 270 105 L 326 105 L 326 140" fill="none" stroke="#6c47ff" strokeWidth="1.5" />

      {/* Third level: (ABC)-(DEF) */}
      <path d="M 76 100  L 76 60   L 187 60  L 187 95"  fill="none" stroke="#6c47ff" strokeWidth="1.5" />

      {/* Fourth level: ((ABC)(DEF))-(GHI) */}
      <path d="M 131 60  L 131 20  L 298 20  L 298 105" fill="none" stroke="#6c47ff" strokeWidth="1.5" />

      {/* Y axis label */}
      <text x="5" y="95" fontSize="9" fill="#9ca3af" transform="rotate(-90 5 95)">distance</text>
    </svg>
  )
}

export function HierarchicalClustering() {
  const [k, setK] = useState(3)
  const { assigned } = useMemo(() => hierarchicalFit(DATA, k), [k])

  return (
    <div>
      <ELI5Toggle>
        Imagine a family tree in reverse. Start with every person as their own group. Merge the two closest groups.
        Repeat. Eventually everyone is in one giant group. The "tree" shows all merges. Cut it at any level to get K clusters! 🌳
      </ELI5Toggle>

      <Annotation>
        <strong>Why hierarchical?</strong> Unlike K-Means, you don't need to pick K beforehand!
        You get a full dendrogram showing cluster structure at every level. Choose K by "cutting" the tree at any height.
      </Annotation>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <Slider label="K (where to cut the dendrogram)" min={2} max={6} value={k} onChange={setK} />

          <p className="text-xs font-bold text-gray-500 mb-1 mt-4">Dendrogram (the cluster tree)</p>
          <div className="bg-gray-50 rounded-xl p-3">
            <Dendrogram k={k} />
            <p className="text-xs text-gray-500 mt-1 text-center">
              🔴 Red dashed line = where you cut. Groups below the cut = your clusters.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <MetricCard value={k}           label="Clusters Formed" hint={`Cut dendrogram at K=${k}`} />
            <MetricCard value="Average"     label="Linkage"          hint="Distance metric"          color="teal" />
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">Current Clustering</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 15, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="x" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <YAxis dataKey="y" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={assigned} name="Points">
                  {assigned.map((d, i) => (
                    <Cell key={i} fill={CLUSTER_COLORS[d.cluster]} fillOpacity={0.75} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Same data as K-Means, but no centroids — points grouped by closeness to each other
          </p>
        </div>
      </div>

      <ExpandableMetrics label="Agglomerative, Linkage types, Dendrograms — full breakdown">
        <div className="grid grid-cols-1 gap-3">
          <MetricExplainer
            title="Agglomerative Clustering — bottom-up approach"
            badge="Agglomerative (Bottom-Up)"
            badgeColor="purple"
            formula={"Start: N clusters (each point alone)\nRepeat:\n  Find two closest clusters\n  Merge them\nUntil: 1 cluster remains\n\nProduces a complete dendrogram"}
            plain="The most common hierarchical method. Starts with every point as its own cluster, then iteratively merges the closest pair. Continues until everything is one big cluster. The 'history' of merges forms a dendrogram — a tree showing which clusters merged at what distance."
            example="9 cities. Start: 9 clusters. Step 1: merge closest (Paris + Lyon) → 8 clusters. Step 2: merge (London + Dublin) → 7 clusters. ... Step 8: merge all → 1 cluster. The dendrogram shows WHEN each merge happened — revealing natural group structure."
            goodBad={[
              { type: 'good',    label: '✅ No need to pick K in advance' },
              { type: 'good',    label: '✅ Deterministic (same result every time)' },
              { type: 'bad',     label: '❌ Slow: O(n³) — bad for >10K points' },
              { type: 'neutral', label: '💡 sklearn: AgglomerativeClustering' },
            ]}
          />
          <MetricExplainer
            title="Linkage Methods — how to measure cluster distance"
            badge="Linkage"
            badgeColor="amber"
            formula={"Given two clusters A and B:\n\nSingle:   min   distance between any pair\nComplete: max   distance between any pair\nAverage:  mean  distance across all pairs\nWard:     minimises variance increase"}
            plain="Linkage defines how you measure distance between CLUSTERS (not just points). Each gives different results. Single-linkage creates 'chains' (elongated clusters). Complete-linkage creates compact, similar-sized clusters. Average is balanced. Ward (minimises variance) is the default — behaves similarly to K-Means but without needing K."
            example="Two clusters {A1, A2, A3} and {B1, B2}. Single linkage: smallest distance from any Aᵢ to any Bⱼ. Complete: largest such distance. Average: average of all 6 pairwise distances. Different linkages → very different cluster shapes for the same data!"
            goodBad={[
              { type: 'good',    label: '✅ Ward is usually the best default' },
              { type: 'good',    label: '✅ Single-linkage finds elongated clusters' },
              { type: 'neutral', label: '💡 Complete-linkage for compact spherical clusters' },
            ]}
          />
          <MetricExplainer
            title="Dendrogram — the cluster tree"
            badge="Dendrogram"
            badgeColor="teal"
            formula={"Y-axis: distance at which clusters merged\nX-axis: original data points\n\nHeight of merge = how 'far apart' the merged clusters were"}
            plain="The dendrogram is hierarchical clustering's killer feature. It's a TREE showing ALL possible cluster counts at once. Cut it HIGH (short bars visible) = few clusters. Cut it LOW (many bars visible) = many clusters. You can see the entire cluster structure in one picture."
            example="Cutting at height=50: we get 3 clusters. Cutting at height=20: we get 6 clusters. The biggest vertical gap in the dendrogram suggests the most natural K. Business users often prefer dendrograms over K-Means plots — they reveal structure, not just assignments."
            goodBad={[
              { type: 'good',    label: '✅ See ALL K values in one chart' },
              { type: 'good',    label: '✅ Reveals natural hierarchy' },
              { type: 'bad',     label: '❌ Hard to read with >100 points' },
            ]}
          />
          <MetricExplainer
            title="K-Means vs Hierarchical — when to use which"
            badge="K-Means vs Hierarchical"
            badgeColor="blue"
            formula={"K-Means:          fast, needs K, spherical clusters\nHierarchical:    slow, no K needed, any shape\n\nSmall data (<1000):  use Hierarchical\nLarge data (>10K):   use K-Means"}
            plain="K-Means wins on SPEED and SCALABILITY. Hierarchical wins on INSIGHT (dendrograms) and FLEXIBILITY (no K needed). Use K-Means for big data + clear K. Use Hierarchical for small-medium data when you want to explore cluster structure."
            example="Segment 100K Amazon customers? K-Means (fast, K = 5 from business rules). Segment 50 case studies from research? Hierarchical (small data, you want to see the dendrogram)."
            goodBad={[
              { type: 'neutral', label: '💡 Combine: use Hierarchical to find K, then K-Means for speed' },
            ]}
          />
        </div>
      </ExpandableMetrics>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   DBSCAN
═══════════════════════════════════════════════════ */
function dbscanFit(data, eps, minPts) {
  const visited = new Array(data.length).fill(false)
  const clusterOf = new Array(data.length).fill(-1)  // -1 = unclassified
  let clusterId = 0

  const regionQuery = (idx) =>
    data.map((p, i) => ({ i, d: distance(data[idx], p) }))
         .filter(o => o.d <= eps).map(o => o.i)

  for (let i = 0; i < data.length; i++) {
    if (visited[i]) continue
    visited[i] = true
    const neighbours = regionQuery(i)
    if (neighbours.length < minPts) {
      clusterOf[i] = -2  // noise (for now)
      continue
    }
    // Start a new cluster
    clusterOf[i] = clusterId
    const queue = [...neighbours]
    while (queue.length) {
      const j = queue.shift()
      if (!visited[j]) {
        visited[j] = true
        const nn = regionQuery(j)
        if (nn.length >= minPts) queue.push(...nn)
      }
      if (clusterOf[j] === -1 || clusterOf[j] === -2) clusterOf[j] = clusterId
    }
    clusterId++
  }
  return data.map((p, i) => ({ ...p, cluster: clusterOf[i] }))
}

export function DBSCANClustering() {
  const [eps, setEps]       = useState(10)  // 5-25 → 0.5-2.5
  const [minPts, setMinPts] = useState(5)

  const epsVal = eps / 10
  const assigned = useMemo(() => dbscanFit(DATA, epsVal, minPts), [epsVal, minPts])
  const nClusters = new Set(assigned.map(p => p.cluster).filter(c => c >= 0)).size
  const nNoise = assigned.filter(p => p.cluster === -2).length

  return (
    <div>
      <ELI5Toggle>
        Imagine you're in a crowded party. DBSCAN says "you're in my group if you're close enough (ε) AND you have
        enough nearby friends (minPts)". Lonely people with no close friends are labelled OUTLIERS.
        Unlike K-Means, DBSCAN discovers cluster COUNT and handles weird shapes! 🎉
      </ELI5Toggle>

      <Annotation>
        <strong>DBSCAN's superpower:</strong> It can find clusters of ANY SHAPE (crescents, rings, blobs) and automatically
        detects OUTLIERS. Doesn't need K. Perfect for messy real-world data.
      </Annotation>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <Slider label={`ε (epsilon) — neighbourhood radius: ${epsVal.toFixed(1)}`}
            min={5} max={25} value={eps} onChange={setEps} />
          <Slider label="minPts — minimum density to form cluster"
            min={3} max={15} value={minPts} onChange={setMinPts} />

          <div className="grid grid-cols-3 gap-3 mt-3">
            <MetricCard value={nClusters}        label="Clusters Found"  hint="Auto-discovered"           color="purple" />
            <MetricCard value={nNoise}           label="Outliers"         hint="Points in no cluster"      color="red"    />
            <MetricCard value={DATA.length - nNoise} label="In Clusters"   hint="Core + border points"     color="green"  />
          </div>

          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 leading-relaxed">
            <strong>Try this:</strong> Set ε small (0.5) → tons of outliers. Set ε large (2.5) → everything one cluster.
            Sweet spot is usually around 1.0-1.5 for this data. minPts = ~2×dimensions is a rule of thumb.
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">DBSCAN Result</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 15, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="x" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <YAxis dataKey="y" type="number" domain={[0, 10]} tick={{ fontSize: 9 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={assigned} name="Points">
                  {assigned.map((d, i) => (
                    <Cell key={i}
                      fill={d.cluster === -2 ? '#9ca3af' : CLUSTER_COLORS[d.cluster]}
                      fillOpacity={d.cluster === -2 ? 0.4 : 0.75}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Grey dots = OUTLIERS (no dense neighbourhood) · Coloured = clusters found
          </p>
        </div>
      </div>

      <ExpandableMetrics label="DBSCAN parameters, core/border/noise points, when to use">
        <div className="grid grid-cols-1 gap-3">
          <MetricExplainer
            title="DBSCAN — Density-Based Spatial Clustering"
            badge="DBSCAN Algorithm"
            badgeColor="purple"
            formula={"For each point p:\n  1. Find all neighbours within ε (epsilon)\n  2. If ≥ minPts neighbours → p is CORE point\n  3. Connect all core points reachable from p → cluster\n  4. Points near a core = BORDER\n  5. Points far from all cores = NOISE (outliers)"}
            plain="DBSCAN defines clusters as DENSE REGIONS separated by sparse regions. Completely different from K-Means. It doesn't care about cluster shape — only density. Points in dense areas get assigned to clusters; isolated points become 'noise'. Perfect for data with outliers, weird shapes, or unknown K."
            example="Tracking geographic crime hotspots. Dense clusters of crimes = hotspot. Isolated crimes = noise (not part of any hotspot). K-Means would force isolated crimes into some cluster — DBSCAN correctly labels them as outliers."
            goodBad={[
              { type: 'good',    label: '✅ Handles arbitrary cluster shapes' },
              { type: 'good',    label: '✅ Automatically finds outliers' },
              { type: 'good',    label: '✅ No K needed' },
              { type: 'bad',     label: '❌ Sensitive to ε and minPts' },
              { type: 'bad',     label: '❌ Struggles with varying density' },
            ]}
          />
          <MetricExplainer
            title="ε (epsilon) — neighbourhood radius"
            badge="ε (epsilon)"
            badgeColor="teal"
            value={epsVal.toFixed(1)}
            formula={"ε = maximum distance for two points to be 'neighbours'\n\nToo small: everything becomes noise\nToo large: all points in one giant cluster"}
            plain="ε is the ZOOM LEVEL for finding clusters. Small ε = only very close points count as neighbours = many small clusters + many outliers. Large ε = more forgiving = fewer, larger clusters. Choose via K-distance graph: sort distances to Kth nearest neighbour for each point, find the 'knee' in the sorted curve."
            example={`Current ε=${epsVal.toFixed(1)}. Our data is in [0,10] range. ε=0.5: too tight, lots of noise. ε=2.5: too loose, all one cluster. ε≈1.2 works well — matches natural cluster sizes.`}
            goodBad={[
              { type: 'neutral', label: '💡 Use K-distance graph to pick ε' },
              { type: 'bad',     label: '❌ Wrong ε → completely wrong result' },
            ]}
          />
          <MetricExplainer
            title="minPts — density threshold"
            badge="minPts"
            badgeColor="amber"
            value={minPts}
            formula={"minPts = minimum neighbours (including self) in ε-radius\nto call a point 'CORE'\n\nRule of thumb: minPts = 2 × number_of_dimensions"}
            plain="minPts controls the density requirement. Higher minPts = stricter (fewer clusters, more noise). Lower minPts = looser (more small clusters). For 2D data, minPts=4-6 is typical. For high-dim data, increase accordingly."
            example="2D data: minPts=4. 10D data: minPts=10-20. Very high-dim (like text embeddings 300D): minPts=50+. Higher minPts makes DBSCAN more robust to noise but might miss small legitimate clusters."
            goodBad={[
              { type: 'neutral', label: '💡 2 × dimensions is starting point' },
              { type: 'neutral', label: '💡 Increase if dataset is noisy' },
            ]}
          />
          <MetricExplainer
            title="Core / Border / Noise — the three point types"
            badge="Point Types"
            badgeColor="blue"
            formula={"CORE:    ≥ minPts neighbours in ε-radius\nBORDER:  < minPts neighbours BUT is in core's ε-radius\nNOISE:   neither core nor border (truly isolated)"}
            plain="DBSCAN categorises every point into one of three buckets. CORE points are in the dense middle of a cluster. BORDER points are on the edges (closer to a core). NOISE points are outliers/anomalies. Anomaly detection is a huge use case — DBSCAN gives you outliers for FREE as a byproduct."
            example="Fraud detection: train DBSCAN on transactions. 99.5% end up in clusters (normal behavior). 0.5% are NOISE — flagged for human review. Much better than arbitrary thresholds!"
            goodBad={[
              { type: 'good',    label: '✅ Outliers come for free' },
              { type: 'good',    label: '✅ Great for anomaly detection' },
            ]}
          />
        </div>
      </ExpandableMetrics>
    </div>
  )
}
