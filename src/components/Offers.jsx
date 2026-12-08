import { OFFERS } from '../constants'

export default function Offers() {
  return (
    <section aria-label="Ofertas" className="bg-brand-yellow text-brand-black">
      <div className="container-site grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] items-center gap-6 py-10">
        <div>
          <p className="mb-1 text-[13px] font-semibold uppercase tracking-[0.1em]">Óculos completo</p>
          <p className="font-display text-[30px] font-bold">Oferta do mês</p>
        </div>
        {OFFERS.map((o) => (
          <div key={o.label} className="border-l border-brand-black/20 pl-6">
            <p className="text-sm">{o.label}</p>
            <p className="mt-1 text-[28px] font-bold">
              {o.prefix && <span className="text-base font-semibold">{o.prefix} </span>}
              {o.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
