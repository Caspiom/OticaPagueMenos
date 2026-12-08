import { useState } from 'react'
import { signIn, forgotPassword, confirmForgotPassword } from './api'
import { inputCls } from './ui'

function Shell({ title, children }) {
  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <img
          src="/imagens/logo-pague-menos.png"
          alt="Ótica Pague Menos"
          className="h-10 w-auto brightness-0 invert mx-auto mb-8"
        />
        <div className="bg-brand-dark border border-white/10 rounded-2xl p-6 space-y-4">
          <h1 className="font-display text-xl font-bold text-white">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}

function Field({ label, ...props }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-white/60">{label}</span>
      <input className={inputCls} {...props} />
    </label>
  )
}

export default function Login({ onLoggedIn }) {
  const [step, setStep] = useState('login') // login | newPassword | forgot | reset
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const run = (fn) => async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const submitLogin = run(async () => {
    const r = await signIn(email, password)
    if (r.status === 'ok') return onLoggedIn()
    setChallenge(r)
    setStep('newPassword')
  })

  const submitNewPassword = run(async () => {
    await challenge.complete(newPassword)
    onLoggedIn()
  })

  const submitForgot = run(async () => {
    await forgotPassword(email)
    setNotice('Enviamos um código para o seu e-mail.')
    setStep('reset')
  })

  const submitReset = run(async () => {
    await confirmForgotPassword(email, code, newPassword)
    setNotice('Senha alterada. Entre com a nova senha.')
    setPassword('')
    setNewPassword('')
    setStep('login')
  })

  const submitBtn = (label) => (
    <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">
      {busy ? 'Aguarde…' : label}
    </button>
  )
  const feedback = (
    <>
      {notice && <p className="text-green-400 text-xs">{notice}</p>}
      {error && <p className="text-red-400 text-xs" role="alert">{error}</p>}
    </>
  )
  const link = (label, to) => (
    <button
      type="button"
      onClick={() => {
        setError('')
        setNotice('')
        setStep(to)
      }}
      className="text-xs text-white/50 hover:text-brand-yellow transition-colors"
    >
      {label}
    </button>
  )

  if (step === 'newPassword') {
    return (
      <Shell title="Crie sua senha">
        <form onSubmit={submitNewPassword} className="space-y-4">
          <p className="text-white/50 text-xs">
            É o seu primeiro acesso. Escolha uma senha com 10+ caracteres, com maiúscula, minúscula e número.
          </p>
          <Field label="Nova senha" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          {feedback}
          {submitBtn('Salvar e entrar')}
        </form>
      </Shell>
    )
  }

  if (step === 'forgot') {
    return (
      <Shell title="Recuperar senha">
        <form onSubmit={submitForgot} className="space-y-4">
          <Field label="E-mail" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {feedback}
          {submitBtn('Enviar código')}
          {link('Voltar', 'login')}
        </form>
      </Shell>
    )
  }

  if (step === 'reset') {
    return (
      <Shell title="Nova senha">
        <form onSubmit={submitReset} className="space-y-4">
          <Field label="Código recebido por e-mail" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Field label="Nova senha" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          {feedback}
          {submitBtn('Trocar senha')}
          {link('Voltar', 'login')}
        </form>
      </Shell>
    )
  }

  return (
    <Shell title="Painel da loja">
      <form onSubmit={submitLogin} className="space-y-4">
        <Field label="E-mail" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {feedback}
        {submitBtn('Entrar')}
        {link('Esqueci minha senha', 'forgot')}
      </form>
    </Shell>
  )
}
