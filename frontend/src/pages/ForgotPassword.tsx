import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import { apiClient } from '../lib/apiClient'
import { BrandMark } from '../components/common/BrandMark'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      await apiClient.request('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email. Please try again.')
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
              Reset Password
            </h1>
            <p className="text-muted-foreground text-sm mt-1.5">
              Enter your email to receive a password reset link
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
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-start gap-2.5 text-left">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                <span>
                  Check your email for a link to reset your password. If it doesn't appear within a few minutes, check your spam folder.
                </span>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to log in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="studio-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-foreground hover:bg-neutral-800 text-primary-foreground py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 group disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
              </button>
            </form>
          )}

          {!success && (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Remember your password?{' '}
              <Link to="/login" className="font-semibold text-foreground hover:underline">
                Log in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
