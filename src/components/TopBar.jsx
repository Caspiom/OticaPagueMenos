import { MapPin } from 'lucide-react'
import { STORE_INFO } from '../constants'

export default function TopBar() {
  return (
    <div className="border-b border-white/[0.08] bg-black text-[13px] text-ink-muted">
      <div className="container-site flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5">
        <span className="flex items-center gap-2">
          <MapPin size={14} className="text-brand-yellow" aria-hidden="true" />
          {STORE_INFO.address} · {STORE_INFO.city}/{STORE_INFO.state}
        </span>
        <span className="flex gap-6">
          <span className="hidden sm:inline">
            {STORE_INFO.hours[0].days}, {STORE_INFO.hours[0].time}
          </span>
          <a href={STORE_INFO.phoneHref} className="text-ink hover:text-brand-yellow">
            {STORE_INFO.phone}
          </a>
        </span>
      </div>
    </div>
  )
}
