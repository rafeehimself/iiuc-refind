import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Hero } from '../components/Sections'
import { btnPrimary, inputClass } from '../lib/ui'

export default function Auth({ mode }) {
  const isRegister = mode === 'register'
  const { signIn, signUp, blockedMessage } = useAuth()
  const say = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    if (isRegister) {
      const { data, error } = await signUp(form.email.trim(), form.password, form.name.trim())
      if (error) setError(error.message)
      else if (data.session) navigate('/dashboard')
      else say('Account created. Check your email to confirm it, then log in.')
    } else {
      const { error } = await signIn(form.email.trim(), form.password)
      if (error) setError(error.message)
      else navigate(location.state?.from || '/dashboard')
    }
    setBusy(false)
  }

  return (
    <Hero className="min-h-[calc(100vh-4rem)]">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="hidden md:block">
          <p className="font-display text-5xl font-extrabold leading-tight">
            {isRegister ? 'Join the IIUC lost and found board.' : 'Welcome back.'}
          </p>
          <p className="mt-4 max-w-[36ch] text-xl text-emerald-50">
            Log in to search, report and claim items on campus.
          </p>
        </div>

        <div className="w-full max-w-md justify-self-center rounded-2xl bg-card/95 p-6 text-ink shadow-2xl backdrop-blur md:justify-self-end">
          <h1 className="font-display text-3xl font-extrabold">{isRegister ? 'Create your account' : 'Log in'}</h1>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            {isRegister && (
              <label className="grid gap-1 font-semibold">
                Full name
                <input required value={form.name} onChange={set('name')} className={inputClass} />
              </label>
            )}
            <label className="grid gap-1 font-semibold">
              Email
              <input type="email" required value={form.email} onChange={set('email')} className={inputClass} />
            </label>
            <label className="grid gap-1 font-semibold">
              Password
              <input type="password" required minLength={6} value={form.password} onChange={set('password')} className={inputClass} />
            </label>
            {(error || blockedMessage) && (
              <p role="alert" className="text-red-700 dark:text-red-400">{error || blockedMessage}</p>
            )}
            <button disabled={busy} className={btnPrimary}>
              {busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
            </button>
          </form>
          <p className="mt-4">
            {isRegister ? 'Already registered?' : 'New here?'}{' '}
            <Link to={isRegister ? '/login' : '/register'} className="text-link underline">
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </div>
    </Hero>
  )
}
