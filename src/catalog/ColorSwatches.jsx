// Bolinhas de cor de um óculos. Não renderiza nada quando há uma cor só.
export default function ColorSwatches({ variants, selected, onSelect, size = 'h-5 w-5' }) {
  if (variants.length < 2) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Cor">
      {variants.map((v, i) => (
        <button
          key={`${v.name}-${i}`}
          type="button"
          role="radio"
          aria-checked={i === selected}
          aria-label={v.name}
          title={v.name}
          onClick={() => onSelect(i)}
          className={`${size} rounded-full border-2 transition-all flex-shrink-0 ${
            i === selected
              ? 'border-brand-yellow scale-110'
              : 'border-white/25 hover:border-white/60'
          } ${v.hex ? '' : 'bg-white/10 text-[8px] text-white/70 flex items-center justify-center'}`}
          style={v.hex ? { backgroundColor: v.hex } : undefined}
        >
          {v.hex ? null : v.name.slice(0, 1)}
        </button>
      ))}
    </div>
  )
}
