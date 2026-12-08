import { Link } from 'react-router-dom'

export default function Logo({ className = 'h-[34px]' }) {
  return (
    <Link to="/" aria-label="Ótica Pague Menos — página inicial" className="inline-block shrink-0">
      <img
        src="/imagens/logo-pague-menos.png"
        alt="Ótica Pague Menos"
        width="497"
        height="89"
        className={`${className} w-auto brightness-0 invert`}
      />
    </Link>
  )
}
