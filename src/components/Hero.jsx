// src/components/Hero.jsx
// Animated landing section with topic pills

import { motion } from 'framer-motion'

const topics = [
  { label: '🗺️ ML Overview',            target: 's-overview',      color: 'teal'   },
  { label: '🔍 EDA',                     target: 's-eda',           color: 'teal'   },
  { label: '📈 Linear Regression',     target: 's-regression',    color: 'purple' },
  { label: '🌳 Decision Trees',         target: 's-regression',    color: 'purple' },
  { label: '🌲 Random Forest',          target: 's-regression',    color: 'purple' },
  { label: '📊 Logistic Regression',    target: 's-classification',color: 'red'    },
  { label: '🎯 KNN',                    target: 's-knn',           color: 'red'    },
  { label: '🧩 Clustering (K-Means)',   target: 's-clustering',    color: 'teal'   },
  { label: '🌳 Hierarchical',            target: 's-clustering',    color: 'teal'   },
  { label: '🌀 DBSCAN',                  target: 's-clustering',    color: 'teal'   },
  { label: '📏 ROC/AUC/F1',             target: 's-metrics',       color: 'red'    },
  { label: '⚖️ Bias vs Variance',       target: 's-concepts',      color: 'gold'   },
  { label: '🔁 SMOTE',                  target: 's-concepts',      color: 'gold'   },
  { label: '🧠 TensorFlow',             target: 's-tensorflow',    color: 'teal'   },
]

const pillColors = {
  purple: 'bg-purple-100 text-purple-700 hover:bg-purple-600 hover:text-white',
  teal:   'bg-teal-100 text-teal-700 hover:bg-teal-600 hover:text-white',
  red:    'bg-red-100 text-red-600 hover:bg-red-500 hover:text-white',
  gold:   'bg-yellow-100 text-yellow-700 hover:bg-yellow-500 hover:text-white',
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }

export function Hero() {
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="relative overflow-hidden pt-24 pb-16 text-center"
      style={{ background: 'linear-gradient(135deg, #f0eaff 0%, #e8f8f6 100%)' }}
    >
      {/* Blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-12 right-20 w-64 h-64 rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #6c47ff, transparent 70%)' }} />
        <div className="absolute bottom-0 left-10 w-48 h-48 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #00c6ae, transparent 70%)' }} />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-4 relative"
      >
        Machine Learning,{' '}
        <span style={{ background: 'linear-gradient(90deg, #6c47ff, #00c6ae)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Explained Visually
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="text-gray-500 text-xl max-w-2xl mx-auto mb-8 leading-relaxed px-4 relative"
      >
        No math degree needed. Adjust sliders, see results instantly, and{' '}
        <em>feel</em> how algorithms think — from beginner to expert.
      </motion.p>

      <motion.div
        variants={container} initial="hidden" animate="show"
        className="flex flex-wrap gap-2 justify-center mb-10 px-4 relative"
      >
        {topics.map(t => (
          <motion.button
            key={t.label} variants={item}
            onClick={() => scrollTo(t.target)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all hover:-translate-y-1 hover:shadow-md ${pillColors[t.color]}`}
          >
            {t.label}
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="flex gap-4 justify-center text-sm text-gray-400 relative"
      >
        <span>🎛️ Interactive sliders</span>
        <span>•</span>
        <span>📊 Live charts</span>
        <span>•</span>
        <span>🧒 ELI5 mode</span>
      </motion.div>
    </div>
  )
}
