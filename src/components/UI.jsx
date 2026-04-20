// src/components/UI.jsx
// Reusable presentational components used across all modules

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Info } from 'lucide-react'

/* ── Card ─────────────────────────────────── */
export function Card({ children, className = '', hover = true }) {
  return (
    <motion.div
      whileHover={hover ? { y: -3, boxShadow: '0 8px 32px rgba(108,71,255,.16)' } : {}}
      transition={{ type: 'spring', stiffness: 300 }}
      className={`bg-white rounded-2xl border border-purple-100 shadow-sm p-6 ${className}`}
    >
      {children}
    </motion.div>
  )
}

/* ── Section ──────────────────────────────── */
export function Section({ id, children, className = '' }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5 }}
      className={`max-w-5xl mx-auto px-6 py-12 ${className}`}
    >
      {children}
    </motion.section>
  )
}

/* ── SectionHeader ────────────────────────── */
export function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-500 text-lg leading-relaxed">{subtitle}</p>
    </div>
  )
}

/* ── Slider ───────────────────────────────── */
export function Slider({ label, min, max, value, step = 1, onChange, unit = '' }) {
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-semibold text-gray-700">{label}</span>
        <span className="text-base font-bold text-purple-600">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  )
}

/* ── Badge ────────────────────────────────── */
export function Badge({ children, color = 'purple' }) {
  const styles = {
    green:  'bg-green-100 text-green-700',
    red:    'bg-red-100 text-red-600',
    blue:   'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
    gold:   'bg-yellow-100 text-yellow-700',
  }
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${styles[color]}`}>
      {children}
    </span>
  )
}

/* ── MetricCard ───────────────────────────── */
export function MetricCard({ value, label, color = 'purple', hint = null }) {
  const textColors = { purple: 'text-purple-600', teal: 'text-teal-500', gold: 'text-yellow-600', green: 'text-green-600', red: 'text-red-500' }
  return (
    <div className="bg-gray-50 rounded-xl p-4 text-center">
      <div className={`text-2xl font-extrabold ${textColors[color] || 'text-purple-600'}`}>{value}</div>
      <div className="text-xs text-gray-400 font-semibold mt-1">{label}</div>
      {hint && <div className="text-[10px] text-gray-400 mt-1 leading-tight">{hint}</div>}
    </div>
  )
}

/* ── MetricExplainer ── reusable deep-dive card for any metric ── */
export function MetricExplainer({ title, badge, badgeColor = 'purple', value, formula, plain, example, goodBad = [] }) {
  const colors = {
    purple: { bg: 'bg-purple-50', border: 'border-purple-200', badge: 'bg-purple-100 text-purple-700', val: 'text-purple-600' },
    teal:   { bg: 'bg-teal-50',   border: 'border-teal-200',   badge: 'bg-teal-100 text-teal-700',     val: 'text-teal-600'   },
    amber:  { bg: 'bg-amber-50',  border: 'border-amber-200',  badge: 'bg-amber-100 text-amber-700',   val: 'text-amber-600'  },
    blue:   { bg: 'bg-blue-50',   border: 'border-blue-200',   badge: 'bg-blue-100 text-blue-700',     val: 'text-blue-600'   },
    red:    { bg: 'bg-red-50',    border: 'border-red-200',    badge: 'bg-red-100 text-red-600',       val: 'text-red-600'    },
    green:  { bg: 'bg-green-50',  border: 'border-green-200',  badge: 'bg-green-100 text-green-700',   val: 'text-green-600'  },
  }
  const c = colors[badgeColor] || colors.purple
  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-4`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.badge}`}>{badge}</span>
        {value !== undefined && <span className={`text-xl font-extrabold ${c.val}`}>{value}</span>}
      </div>
      <h4 className="font-bold text-gray-800 text-sm mb-2">{title}</h4>

      {formula && (
        <div className="bg-white rounded-lg px-3 py-2 mb-2 border border-gray-100">
          <p className="text-[10px] text-gray-400 font-semibold mb-0.5">FORMULA</p>
          <p className="font-mono text-xs text-purple-700 leading-relaxed whitespace-pre-line">{formula}</p>
        </div>
      )}

      {plain && (
        <div className="mb-2">
          <p className="text-[10px] text-gray-400 font-semibold mb-0.5">PLAIN ENGLISH</p>
          <p className="text-xs text-gray-700 leading-relaxed">{plain}</p>
        </div>
      )}

      {example && (
        <div className="mb-2">
          <p className="text-[10px] text-gray-400 font-semibold mb-0.5">EXAMPLE</p>
          <p className="text-xs text-gray-700 leading-relaxed">{example}</p>
        </div>
      )}

      {goodBad.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {goodBad.map((g, i) => (
            <span key={i} className={`text-[11px] px-2 py-0.5 rounded-full font-semibold
              ${g.type === 'good' ? 'bg-green-100 text-green-700' :
                g.type === 'bad'  ? 'bg-red-100 text-red-600' :
                                    'bg-gray-100 text-gray-600'}`}>
              {g.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Expandable explainer trigger ── */
export function ExpandableMetrics({ label = 'Click to understand these metrics', children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full py-2 rounded-xl border border-purple-200 text-purple-600 text-xs font-bold hover:bg-purple-50 transition-all"
      >
        {open ? '▲ Hide explanation' : `▼ ${label}`}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-3">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── TermTooltip ── inline term with hover definition ── */
export function Term({ label, definition, formula }) {
  return (
    <span className="relative inline-block group cursor-help">
      <span className="border-b border-dashed border-purple-400 text-purple-700 font-semibold">{label}</span>
      <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block z-50 w-64 bg-gray-900 text-white text-xs rounded-xl p-3 text-left leading-relaxed shadow-xl pointer-events-none">
        <strong>{label}</strong>
        {formula && <div className="font-mono text-xs mt-1 text-purple-300">{formula}</div>}
        <div className="mt-1 text-gray-200">{definition}</div>
      </span>
    </span>
  )
}

/* ── ResultBox ────────────────────────────── */
export function ResultBox({ children }) {
  return (
    <div className="bg-white rounded-xl border border-purple-100 p-4 mt-4">
      {children}
    </div>
  )
}

/* ── BigNumber ────────────────────────────── */
export function BigNumber({ value, label, color = 'text-purple-600' }) {
  return (
    <div>
      <div className={`text-4xl font-extrabold leading-none ${color}`}>{value}</div>
      <div className="text-xs text-gray-400 mt-1">{label}</div>
    </div>
  )
}

/* ── ELI5Toggle ───────────────────────────── */
export function ELI5Toggle({ id, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold transition-all ${
          open
            ? 'bg-yellow-500 text-white border-yellow-500'
            : 'bg-yellow-50 text-yellow-600 border-yellow-300 hover:bg-yellow-100'
        }`}
      >
        🧒 Explain Like I'm 10
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-xl text-sm leading-7 text-gray-700">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Annotation ───────────────────────────── */
export function Annotation({ children }) {
  return (
    <div className="bg-purple-50 border-l-4 border-purple-400 rounded-r-xl px-4 py-3 my-3 text-sm text-gray-700 leading-relaxed">
      {children}
    </div>
  )
}

/* ── Tooltip ──────────────────────────────── */
export function Tooltip({ text, children }) {
  const [show, setShow] = useState(false)
  return (
    <span
      className="relative inline-flex items-center gap-1 cursor-help"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <Info size={14} className="text-purple-400" />
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 bg-gray-900 text-white text-xs rounded-xl px-3 py-2 w-48 text-center leading-snug shadow-xl pointer-events-none"
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ── ProgressBar ──────────────────────────── */
export function ProgressBar({ value, max = 100 }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ background: 'linear-gradient(90deg, #6c47ff, #00c6ae)' }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      />
    </div>
  )
}

/* ── StepRow ──────────────────────────────── */
export function StepRow({ num, title, description }) {
  return (
    <div className="flex gap-4 items-start p-4 bg-gray-50 rounded-xl mb-3">
      <div className="w-9 h-9 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
        {num}
      </div>
      <div>
        <h4 className="font-bold text-sm mb-1">{title}</h4>
        <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
      </div>
    </div>
  )
}

/* ── Tabs ─────────────────────────────────── */
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-4 py-1.5 rounded-full border text-sm font-semibold transition-all ${
            active === tab.id
              ? 'bg-purple-600 text-white border-purple-600'
              : 'border-purple-200 text-gray-500 hover:border-purple-400 hover:text-purple-600'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
