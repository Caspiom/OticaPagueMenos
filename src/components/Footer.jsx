import { Link } from 'react-router-dom'
import Logo from './Logo'
import { STORE_INFO, WHATSAPP_LINK } from '../constants'

const linkClass = 'text-ink-muted transition-colors hover:text-brand-yellow'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-white/[0.08] bg-black text-sm text-ink-muted">
      <div className="container-site grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-8 pb-8 pt-14">
        <div className="flex flex-col gap-3.5">
          <Logo className="h-[30px]" />
          <p className="leading-relaxed">Óculos de grau, solares e lentes de contato em Salvador.</p>
        </div>
        <nav aria-label="Loja" className="flex flex-col gap-2.5">
          <span className="font-semibold text-ink">Loja</span>
          <Link to="/catalogo" className={linkClass}>
            Catálogo
          </Link>
          <Link to="/#como-funciona" className={linkClass}>
            Exame de vista
          </Link>
          <Link to="/#avaliacoes" className={linkClass}>
            Avaliações
          </Link>
        </nav>
        <div className="flex flex-col gap-2.5">
          <span className="font-semibold text-ink">Atendimento</span>
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className={linkClass}>
            WhatsApp
          </a>
          <a href={STORE_INFO.phoneHref} className={linkClass}>
            {STORE_INFO.phone}
          </a>
          <a href={`mailto:${STORE_INFO.email}`} className={linkClass}>
            {STORE_INFO.email}
          </a>
          <a href={STORE_INFO.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
            Instagram
          </a>
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="font-semibold text-ink">Endereço</span>
          <span className="leading-relaxed">
            {STORE_INFO.address}
            <br />
            {STORE_INFO.street}
            <br />
            {STORE_INFO.city}/{STORE_INFO.state} · CEP {STORE_INFO.cep}
          </span>
        </div>
      </div>
      <div className="container-site flex flex-wrap justify-between gap-2 border-t border-white/[0.08] pb-7 pt-5 text-[13px]">
        <span>
          © {year} {STORE_INFO.name}
          {STORE_INFO.cnpj ? ` · CNPJ ${STORE_INFO.cnpj}` : ''} · Preços e condições sujeitos a alteração.
        </span>
        <span>
          Site por{' '}
          <a
            href="https://lucasgasparidev.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-ink"
          >
            Gaspari Dev
          </a>
        </span>
      </div>
    </footer>
  )
}
