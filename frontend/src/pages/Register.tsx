import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowRight, AlertCircle, Mail, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useSEO } from '../hooks/useSEO'
import { BrandMark } from '../components/common/BrandMark'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  useSEO({ title: 'Create Account', noIndex: true })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      await register({ name, email, password })
      navigate('/dashboard')
    } catch (err: any) {
      const msg = err.message || 'Registration failed'
      if (msg.toLowerCase().includes('check your email') || msg.toLowerCase().includes('confirm')) {
        setInfo(msg)
      } else {
        setError(msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-4 py-12 relative">
      <div className="fixed inset-0 bg-studio-grid pointer-events-none opacity-60 z-0" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        <div className="mb-8">
          <BrandMark to="/" />
        </div>

        <div className="w-full studio-card p-7 sm:p-9 rounded-3xl">
          <div className="text-center mb-7">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground tracking-tight">
              Create an Account
            </h1>
            <p className="text-muted-foreground text-sm mt-1.5">
              Turn your resume into a stunning portfolio in seconds
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-sm font-medium flex items-start gap-2.5"
            >
              <Mail className="w-4 h-4 mt-0.5 shrink-0 text-blue-600" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-name" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                required
                placeholder="Jane Doe"
                className="studio-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label htmlFor="register-email" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                required
                placeholder="you@example.com"
                className="studio-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label htmlFor="register-password" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  className="studio-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                required
                id="terms"
                className="mt-0.5 w-4 h-4 rounded border-border-strong text-foreground focus:ring-blue-600"
              />
              <label htmlFor="terms" className="text-xs sm:text-sm text-muted-foreground leading-snug">
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-foreground hover:underline" target="_blank">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-foreground hover:underline" target="_blank">
                  Privacy Policy
                </Link>
                . I understand that my data will never be sold.
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 bg-foreground hover:bg-neutral-800 text-primary-foreground py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 group disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              {!submitting && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-foreground hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
