import { STORE_INFO } from '../constants'

const steps = [
  {
    title: 'Exame de vista gratuito',
    text: 'Refração com optometrista na loja. Agende pelo WhatsApp ou venha direto.',
  },
  {
    title: 'Escolha da armação e lente',
    text: 'Consultoria para o formato do rosto e indicação da lente certa para a sua receita.',
  },
  {
    title: STORE_INFO.deliveryDays
      ? `Retire em até ${STORE_INFO.deliveryDays} dias úteis`
      : 'Retire seus óculos prontos',
    text: 'Montagem e ajuste na própria loja, com garantia de 1 ano na armação.',
  },
]

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="border-y border-white/[0.06] bg-brand-surface">
      <div className="container-site py-[88px]">
        <p className="eyebrow mb-2.5">Como funciona</p>
        <h2 className="heading-section mb-12 max-w-[640px]">Do exame ao óculos pronto, tudo na mesma loja</h2>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-3 border-t-2 border-brand-yellow pt-6">
              <span className="text-sm font-semibold text-brand-yellow">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-xl font-semibold">{s.title}</span>
              <span className="text-[15px] leading-relaxed text-ink-muted">{s.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
