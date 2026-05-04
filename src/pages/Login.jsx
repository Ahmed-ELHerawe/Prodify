import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { Zap, Eye, EyeOff, LogIn } from 'lucide-react'

export default function Login() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data) => {
    setServerError('')
    const result = login(data.email, data.password)
    if (result.success) {
      navigate('/dashboard')
    } else {
      setServerError(result.error)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-ink auth-bg">
      <div className="w-full max-w-sm animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-10 h-10 rounded-2xl bg-accent-gold/20 border border-accent-gold/30 flex items-center justify-center">
            <Zap size={18} className="text-accent-gold" />
          </div>
          <span className="font-display font-bold text-2xl text-cream tracking-tight">Prodify</span>
        </div>

        <div className="card">
          <h1 className="font-display text-xl font-bold text-cream mb-1">Welcome back</h1>
          <p className="text-cream/40 text-sm mb-6">Sign in to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && <p className="text-accent-red text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/30 hover:text-cream/60 transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-accent-red text-xs mt-1">{errors.password.message}</p>}
            </div>

            {serverError && (
              <div className="bg-accent-red/10 border border-accent-red/20 rounded-xl px-4 py-2.5 text-accent-red text-sm">
                {serverError}
              </div>
            )}

            <button type="submit" disabled={isSubmitting}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              <LogIn size={15} />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-cream/40 mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-accent-gold hover:text-amber-400 transition-colors">
              Create one
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-cream/20 mt-4 font-mono">
          Your data stays on your device
        </p>
      </div>
    </div>
  )
}
