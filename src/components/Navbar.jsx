import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import { whatsappExamLink } from '../constants'

const links = [
  { label: 'Catálogo', to: '/catalogo' },
  { label: 'Exame de vista', to: '/#como-funciona' },
  { label: 'Avaliações', to: '/#avaliacoes' },
  { label: 'A loja', to: '/#localizacao' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => setOpen(false), [pathname, hash])

  const linkClass = (to) => {
    const active = to === '/catalogo' && pathname.startsWith('/catalogo')
    return `transition-colors hover:text-brand-yellow ${active ? 'text-brand-yellow' : 'text-ink-muted'}`
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-brand-black/95 backdrop-blur">
      <div className="container-site flex h-[76px] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Principal" className="hidden items-center gap-8 text-[15px] font-medium lg:flex">
          {links.map((l) =>
            l.to.includes('#') ? (
              <Link key={l.to} to={l.to} className={linkClass(l.to)}>
                {l.label}
              </Link>
            ) : (
              <NavLink key={l.to} to={l.to} className={linkClass(l.to)}>
                {l.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={whatsappExamLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary hidden h-11 whitespace-nowrap px-5 text-sm sm:inline-flex"
          >
            Agendar exame
          </a>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:text-brand-yellow lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="menu-mobile"
          aria-label="Principal"
          className="border-t border-white/10 bg-brand-black lg:hidden"
        >
          <ul className="container-site py-3">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="block border-b border-white/[0.06] py-3.5 text-base font-medium text-ink-soft hover:text-brand-yellow"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="pt-4 sm:hidden">
              <a
                href={whatsappExamLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
                Agendar exame gratuito
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
