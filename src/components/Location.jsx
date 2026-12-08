import { STORE_INFO, WHATSAPP_LINK } from '../constants'

export default function Location() {
  return (
    <section id="localizacao" className="container-site pb-24">
      <div className="flex flex-wrap overflow-hidden rounded-3xl bg-brand-surface">
        <div className="min-h-[360px] flex-[1_1_480px] bg-brand-surface-2">
          <iframe
            src={STORE_INFO.mapsEmbed}
            title="Mapa: Ótica Pague Menos no Shopping Piedade, Salvador"
            className="h-full min-h-[360px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="flex flex-[1_1_360px] flex-col gap-5 p-8 sm:p-12">
          <h2 className="font-display text-4xl font-bold">Visite a loja</h2>
          <address className="text-base not-italic leading-[1.7] text-ink-soft">
            {STORE_INFO.address}
            <br />
            {STORE_INFO.street} · {STORE_INFO.neighborhood}
            <br />
            {STORE_INFO.city}/{STORE_INFO.state} · CEP {STORE_INFO.cep}
          </address>
          {STORE_INFO.hours.map((h) => (
            <p key={h.days} className="text-base text-ink-muted">
              {h.days}, {h.time}
            </p>
          ))}
          <div className="mt-2 flex flex-wrap gap-3">
            <a href={STORE_INFO.mapsLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Como chegar
            </a>
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-outline">
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
