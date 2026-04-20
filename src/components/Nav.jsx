// src/components/Nav.jsx
// Fixed navigation bar with section links

export function Nav() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center gap-2 px-6 h-14 bg-white/90 backdrop-blur-xl border-b border-purple-100">
      <span className="text-xl font-extrabold text-purple-600 mr-auto tracking-tight">
        Data<span className="text-teal-500">Sci</span> Visual
      </span>
      {[
        ['Overview', 's-overview'],
        ['EDA', 's-eda'],
        ['Regression', 's-regression'],
        ['Classification', 's-classification'],
        ['Clustering', 's-clustering'],
        ['Metrics', 's-metrics'],
        ['Deep Learning', 's-tensorflow'],
      ].map(([label, id]) => (
        <button
          key={id}
          onClick={() => scrollTo(id)}
          className="px-3 py-1 rounded-full border border-purple-200 text-xs font-semibold text-gray-500 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all hidden md:block"
        >
          {label}
        </button>
      ))}
    </nav>
  )
}
