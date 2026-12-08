import { ChevronLeft, ChevronRight } from 'lucide-react'

// 1 … 4 5 [6] 7 8 … 20
function pageList(current, total) {
  const set = new Set([1, total, current, current - 1, current + 1])
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n))
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((n) => set.add(n))
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  return nums.flatMap((n, i) => (i > 0 && n - nums[i - 1] > 1 ? ['gap-' + n, n] : [n]))
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages < 2) return null
  const base = 'min-w-[40px] h-10 px-3 rounded-full text-sm font-semibold flex items-center justify-center transition-colors'
  return (
    <nav aria-label="Paginação" className="flex items-center justify-center gap-1.5 mt-12 flex-wrap">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Página anterior"
        className={`${base} bg-white/5 text-white/70 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5`}
      >
        <ChevronLeft size={16} />
      </button>
      {pageList(page, totalPages).map((n) =>
        typeof n === 'string' ? (
          <span key={n} className="text-white/30 px-1" aria-hidden="true">…</span>
        ) : (
          <button
            key={n}
            onClick={() => onChange(n)}
            aria-label={`Página ${n}`}
            aria-current={n === page ? 'page' : undefined}
            className={`${base} ${n === page ? 'bg-brand-yellow text-brand-black' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}
          >
            {n}
          </button>
        ),
      )}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Próxima página"
        className={`${base} bg-white/5 text-white/70 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5`}
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
