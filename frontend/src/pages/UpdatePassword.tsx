import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { apiClient } from '../lib/apiClient'
import { BrandMark } from '../components/common/BrandMark'

function getInitialRecoveryToken(): string | null {
  const hash = window.location.hash.substring(1)
  const params = new URLSearchParams(hash)
  return params.get('access_token')
}

export default function UpdatePassword() {
  const [token] = useState<string | null>(getInitialRecoveryToken)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(() =>
    getInitialRecoveryToken()
      ? ''
      : 'Invalid or missing recovery token. Please request a new password reset link.'
  )
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setError('')
    setLoading(true)

    try {
      await apiClient.request('/auth/update-password', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      })
      setSuccess(true)
      window.history.replaceState(null, '', window.location.pathname)
    } catch (err: any) {
      setError(err.message || 'Failed to update password. Your link might have expired.')
    } finally {
      setLoading(false)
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
              New Password
            </h1>
            <p className="text-muted-foreground text-sm mt-1.5">
              Enter your new password below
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

          {success ? (
            <div className="text-center">
              <div className="mb-6 p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col items-center gap-2.5">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                <span className="text-emerald-900 font-semibold text-sm">
                  Password updated successfully!
                </span>
              </div>
              <Link
                to="/login"
                className="w-full bg-foreground hover:bg-neutral-800 text-primary-foreground py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                Go to log in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    className="studio-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || !token}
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
              <button
                type="submit"
                disabled={loading || !token}
                className="w-full mt-2 bg-foreground hover:bg-neutral-800 text-primary-foreground py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 group disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>{loading ? 'Updating...' : 'Update Password'}</span>
                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
