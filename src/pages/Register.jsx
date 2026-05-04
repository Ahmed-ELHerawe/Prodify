import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { Zap, Eye, EyeOff, UserPlus } from 'lucide-react'

export default function Register() {
  const register_ = useAuthStore((s) => s.register)
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const password = watch('password')

  const onSubmit = (data) => {
    setServerError('')
    const result = register_(data)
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
          <h1 className="font-display text-xl font-bold text-cream mb-1">Create account</h1>
          <p className="text-cream/40 text-sm mb-6">Start your productivity journey</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input
                className="input"
                placeholder="Ahmed Mohamed"
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
              />
              {errors.name && <p className="text-accent-red text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' }
                })}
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
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'At least 6 characters' }
                  })}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/30 hover:text-cream/60 transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-accent-red text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (v) => v === password || 'Passwords do not match'
                })}
              />
              {errors.confirmPassword && <p className="text-accent-red text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            {serverError && (
              <div className="bg-accent-red/10 border border-accent-red/20 rounded-xl px-4 py-2.5 text-accent-red text-sm">
                {serverError}
              </div>
            )}

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              <UserPlus size={15} /> Create Account
            </button>
          </form>

          <p className="text-center text-sm text-cream/40 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-accent-gold hover:text-amber-400 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
