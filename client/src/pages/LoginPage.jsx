import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, ArrowRight, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

// ── Shared layout ──────────────────────────────────────────────────────────────
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden bg-dark-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(212,160,23,0.18)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_70%,rgba(108,99,255,0.10)_0%,transparent_55%)]" />
        {/* Grid */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
          <defs><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#g)"/>
        </svg>

        <motion.div className="relative z-10 text-center px-12"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(212,160,23,0.4)]">
            <span className="font-display font-bold text-dark-950 text-4xl">L</span>
          </div>
          <h2 className="font-display text-4xl font-bold text-white mb-4">
            Welcome to<br />
            <span className="bg-gradient-to-r from-gold-400 to-gold-300 bg-clip-text text-transparent">LUXE Store</span>
          </h2>
          <p className="text-white/40 text-sm leading-relaxed max-w-xs mx-auto">
            Premium products curated for those who appreciate the finest things in life.
          </p>
          <div className="grid grid-cols-3 gap-6 mt-10 max-w-xs mx-auto">
            {[['50K+','Customers'],['2K+','Products'],['99%','Satisfaction']].map(([v,l]) => (
              <div key={l} className="text-center">
                <p className="font-display font-bold text-gold-400 text-xl">{v}</p>
                <p className="text-white/30 text-xs mt-1">{l}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div className="w-full max-w-md"
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
              <span className="font-display font-bold text-dark-950 text-lg">L</span>
            </div>
            <span className="font-display font-bold text-xl text-white">LUXE</span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-white mb-2">{title}</h1>
          <p className="text-white/40 text-sm mb-8">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  )
}

// ── Input helper ───────────────────────────────────────────────────────────────
function Field({ label, type = 'text', value, onChange, placeholder, Icon, toggle, onToggle, error }) {
  return (
    <div>
      {label && <label className="block text-xs font-medium text-white/50 mb-1.5">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />}
        <input
          type={type} value={value} onChange={onChange} placeholder={placeholder}
          className={`input-dark ${Icon ? 'pl-10' : ''} ${toggle ? 'pr-10' : ''} ${error ? '!border-red-500/50' : ''}`}
        />
        {toggle !== undefined && (
          <button type="button" onClick={onToggle}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
            {type === 'password' ? <Eye size={15} /> : <EyeOff size={15} />}
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// Login Page
// ══════════════════════════════════════════════════════════════════════════════
export function LoginPage() {
  const [email,   setEmail]   = useState('')
  const [pw,      setPw]      = useState('')
  const [showPw,  setShowPw]  = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors,  setErrors]  = useState({})
  const { login } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const from      = location.state?.from?.pathname || '/'

  const validate = () => {
    const e = {}
    if (!email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email'
    if (!pw) e.pw = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const res = await login(email.trim(), pw)
    setLoading(false)
    if (res.ok) navigate(from, { replace: true })
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your LUXE account">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" Icon={Mail} error={errors.email} />
        <Field label="Password" type={showPw ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)}
          placeholder="••••••••" Icon={Lock} toggle={showPw} onToggle={() => setShowPw(!showPw)} error={errors.pw} />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs text-gold-400 hover:text-gold-300 transition-colors">Forgot password?</Link>
        </div>

        <button type="submit" disabled={loading}
          className="btn-gold w-full py-3.5 rounded-2xl text-base shadow-[0_0_25px_rgba(212,160,23,0.3)] disabled:opacity-60 mt-2">
          {loading ? 'Signing in…' : <span className="flex items-center justify-center gap-2">Sign In <ArrowRight size={16} /></span>}
        </button>
      </form>

      <p className="text-center text-white/40 text-sm mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-gold-400 font-semibold hover:text-gold-300 transition-colors">Create one</Link>
      </p>

      {/* Demo hint */}
      {/* <div className="mt-5 p-3.5 rounded-xl bg-gold-500/5 border border-gold-500/15 text-xs text-white/40">
        <p className="font-semibold text-gold-400 mb-1">Demo credentials</p>
        <p>Admin: <span className="text-white/60">admin@luxe.store</span> / <span className="text-white/60">Admin@123</span></p>
      </div> */}
    </AuthLayout>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// Register Page
// ══════════════════════════════════════════════════════════════════════════════
export function RegisterPage() {
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [pw,      setPw]      = useState('')
  const [showPw,  setShowPw]  = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors,  setErrors]  = useState({})
  const { register } = useAuth()
  const navigate = useNavigate()

  const strength = pw.length >= 8 && /[A-Z]/.test(pw) && /[0-9]/.test(pw)

  const validate = () => {
    const e = {}
    if (!name.trim()) e.name = 'Name is required'
    if (!email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email'
    if (!pw) e.pw = 'Password is required'
    else if (pw.length < 8) e.pw = 'Min 8 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const res = await register(name.trim(), email.trim(), pw)
    setLoading(false)
    if (res.ok) navigate('/')
  }

  return (
    <AuthLayout title="Create account" subtitle="Join LUXE and elevate your lifestyle">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Full name" value={name} onChange={e => setName(e.target.value)}
          placeholder="Your full name" Icon={User} error={errors.name} />
        <Field label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" Icon={Mail} error={errors.email} />
        <div>
          <Field label="Password" type={showPw ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)}
            placeholder="Min 8 chars, 1 uppercase, 1 number" Icon={Lock}
            toggle={showPw} onToggle={() => setShowPw(!showPw)} error={errors.pw} />
          {pw && (
            <div className="mt-1.5 h-1 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${strength ? 'bg-green-500' : pw.length >= 6 ? 'bg-yellow-500' : 'bg-red-500'}`}
                animate={{ scaleX: strength ? 1 : pw.length >= 6 ? 0.6 : 0.3, originX: 0 }}
              />
            </div>
          )}
        </div>

        <button type="submit" disabled={loading}
          className="btn-gold w-full py-3.5 rounded-2xl text-base shadow-[0_0_25px_rgba(212,160,23,0.3)] disabled:opacity-60 mt-2">
          {loading ? 'Creating account…' : <span className="flex items-center justify-center gap-2">Create Account <ArrowRight size={16} /></span>}
        </button>
      </form>

      <p className="text-center text-white/40 text-sm mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-gold-400 font-semibold hover:text-gold-300 transition-colors">Sign in</Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
