import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../stores/authStore'
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react'
import clsx from 'clsx'

export default function AuthPage() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)

  const { register: reg, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = (data) => {
    setError('')
    if (mode === 'login') {
      const res = login(data.email, data.password)
      if (!res.success) setError(res.error)
    } else {
      const res = register(data)
      if (!res.success) setError(res.error)
    }
  }

  const switchMode = (m) => {
    setMode(m)
    setError('')
    reset()
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #D4A853, transparent 70%)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-4"
          style={{ background: 'radial-gradient(circle, #4CAF78, transparent 70%)' }} />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="w-full max-w-sm relative z-10 animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-accent-gold/20 border border-accent-gold/30 flex items-center justify-center">
            <Zap size={18} className="text-accent-gold" />
          </div>
          <span className="font-display font-bold text-2xl text-cream tracking-tight">Prodify</span>
        </div>

        {/* Card */}
        <div className="card border border-white/8 shadow-2xl">
          {/* Tabs */}
          <div className="flex bg-ink-muted rounded-xl p-1 mb-6">
            {['login', 'register'].map((m) => (
              <button key={m} onClick={() => switchMode(m)}
                className={clsx('flex-1 py-2 rounded-lg text-sm font-display capitalize transition-all',
                  mode === m ? 'bg-accent-gold/15 text-accent-gold border border-accent-gold/20' : 'text-cream/40 hover:text-cream'
                )}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {mode === 'register' && (
              <div className="animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
                <label className="label">Full Name</label>
                <input className="input" placeholder="Ahmed Mohamed"
                  {...reg('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } })} />
                {errors.name && <p className="text-accent-red text-xs mt-1">{errors.name.message}</p>}
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com"
                {...reg('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' }
                })} />
              {errors.email && <p className="text-accent-red text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input pr-10" placeholder="••••••••"
                  {...reg('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Min 6 characters' }
                  })} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/30 hover:text-cream/60 transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-accent-red text-xs mt-1">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="bg-accent-red/10 border border-accent-red/20 rounded-xl px-4 py-2.5 text-accent-red text-sm animate-fade-in">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight size={15} />
            </button>
          </form>

          {/* Demo hint */}
          {mode === 'login' && (
            <div className="mt-4 p-3 bg-white/3 rounded-xl border border-white/5">
              <p className="text-xs text-cream/30 text-center font-mono">
                New here? Switch to Sign Up to create an account
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-cream/20 mt-6 font-mono">
          Your data stays on your device 🔒
        </p>
      </div>
    </div>
  )
}
