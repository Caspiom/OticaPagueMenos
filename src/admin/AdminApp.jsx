import { useCallback, useEffect, useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { LogOut, ExternalLink } from 'lucide-react'
import Login from './Login'
import ProductList from './ProductList'
import ProductForm from './ProductForm'
import PromoList from './PromoList'
import PromoForm from './PromoForm'
import { getToken, signOut } from './api'

export default function AdminApp() {
  const [auth, setAuth] = useState('checking') // checking | out | in
  const { pathname } = useLocation()
  const inPromos = pathname.startsWith('/admin/promocoes')

  useEffect(() => {
    document.title = 'Painel | Ótica Pague Menos'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex,nofollow'
    document.head.appendChild(meta)
    getToken().then((t) => setAuth(t ? 'in' : 'out'))
    return () => meta.remove()
  }, [])

  const expired = useCallback(() => {
    signOut()
    setAuth('out')
  }, [])

  if (auth === 'checking') return <div className="min-h-screen bg-brand-black" />
  if (auth === 'out') return <Login onLoggedIn={() => setAuth('in')} />

  return (
    <div className="min-h-screen bg-brand-black text-white">
      <header className="border-b border-white/10 bg-brand-dark">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3">
            <img src="/imagens/logo-pague-menos.png" alt="" className="h-8 w-auto brightness-0 invert" />
            <span className="text-white/50 text-sm hidden sm:inline">Painel</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <a href="/catalogo" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-white/60 hover:text-brand-yellow">
              Ver site <ExternalLink size={14} />
            </a>
            <button onClick={expired} className="flex items-center gap-1.5 text-white/60 hover:text-brand-yellow">
              <LogOut size={15} /> Sair
            </button>
          </div>
        </div>
      </header>
      <nav className="max-w-5xl mx-auto px-4 pt-6 flex gap-2" aria-label="Seções do painel">
        {[
          ['/admin', 'Óculos', !inPromos],
          ['/admin/promocoes', 'Promoções', inPromos],
        ].map(([to, label, active]) => (
          <Link
            key={to}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              active ? 'bg-brand-yellow text-brand-black' : 'bg-white/5 text-white/60 hover:bg-white/10'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Routes>
          <Route index element={<ProductList onExpired={expired} />} />
          <Route path="novo" element={<ProductForm onExpired={expired} />} />
          <Route path="promocoes" element={<PromoList onExpired={expired} />} />
          <Route path="promocoes/nova" element={<PromoForm onExpired={expired} />} />
          <Route path="promocoes/:id" element={<PromoForm onExpired={expired} />} />
          <Route path=":id" element={<ProductForm onExpired={expired} />} />
        </Routes>
      </main>
    </div>
  )
}
