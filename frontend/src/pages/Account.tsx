import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../lib/apiClient'
import { Mail, Lock, ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff, Shield } from 'lucide-react'

export default function Account() {
  const { user } = useAuth()

  // Email change state
  const [emailPassword, setEmailPassword] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [emailSuccess, setEmailSuccess] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [showEmailPassword, setShowEmailPassword] = useState(false)

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailError('')
    setEmailSuccess(false)
    setEmailLoading(true)

    try {
      await apiClient.request('/auth/change-email', {
        method: 'POST',
        body: JSON.stringify({
          current_password: emailPassword,
          new_email: newEmail,
        }),
      })
      setEmailSuccess(true)
      setEmailPassword('')
      setNewEmail('')
      setTimeout(() => window.location.reload(), 1500)
    } catch (err: any) {
      setEmailError(err.message || 'Failed to change email. Please try again.')
    } finally {
      setEmailLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess(false)
    setPasswordLoading(true)

    try {
      await apiClient.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
        }),
      })
      setPasswordSuccess(true)
      setCurrentPassword('')
    } catch (err: any) {
      setPasswordError(err.message || 'Failed to send reset email. Please try again.')
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="mb-8">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
          Profile & Security
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-foreground tracking-tight mt-0.5">
          Account Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your email address and password</p>
      </div>

      {/* Current Account Info */}
      <div className="mb-6 studio-card rounded-2xl p-5 sm:p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-foreground text-primary-foreground flex items-center justify-center font-display font-extrabold text-lg shrink-0">
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-foreground text-lg truncate">{user?.name}</p>
          <p className="text-muted-foreground text-sm truncate">{user?.email}</p>
        </div>
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
          <Shield className="w-3.5 h-3.5 text-emerald-700" />
          <span className="text-xs font-semibold text-emerald-800">Verified</span>
        </div>
      </div>

      {/* Side-by-Side Security Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Change Email Section */}
        <section className="studio-card rounded-3xl overflow-hidden">
          <div className="px-6 py-4.5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-blue-700" />
            </div>
            <div>
              <h2 className="font-display font-bold text-foreground text-base sm:text-lg">
                Change Email
              </h2>
              <p className="text-xs text-muted-foreground">A confirmation will be sent to your new email</p>
            </div>
          </div>

          <div className="p-6">
            {emailError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                <span>{emailError}</span>
              </div>
            )}

            {emailSuccess ? (
              <div className="text-center py-3">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center gap-2.5">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  <span className="text-emerald-900 font-semibold text-sm">
                    Your email has been changed successfully. Please log in again with your new email.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEmailSuccess(false)}
                  className="mt-4 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  Change again
                </button>
              </div>
            ) : (
              <form onSubmit={handleEmailChange} className="space-y-4">
                <div>
                  <label htmlFor="email-cur-pw" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="email-cur-pw"
                      type={showEmailPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your current password"
                      className="studio-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-sm"
                      value={emailPassword}
                      onChange={(e) => setEmailPassword(e.target.value)}
                      disabled={emailLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowEmailPassword(!showEmailPassword)}
                      aria-label={showEmailPassword ? 'Hide current password' : 'Show current password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showEmailPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="new-email" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    New Email Address
                  </label>
                  <input
                    id="new-email"
                    type="email"
                    required
                    placeholder="newemail@example.com"
                    className="studio-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    disabled={emailLoading}
                  />
                </div>
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="w-full bg-foreground hover:bg-neutral-800 text-primary-foreground py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 group disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>{emailLoading ? 'Sending confirmation...' : 'Change Email'}</span>
                  {!emailLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Change Password Section */}
        <section className="studio-card rounded-3xl overflow-hidden">
          <div className="px-6 py-4.5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <h2 className="font-display font-bold text-foreground text-base sm:text-lg">
                Change Password
              </h2>
              <p className="text-xs text-muted-foreground">You'll receive a reset link via email</p>
            </div>
          </div>

          <div className="p-6">
            {passwordError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess ? (
              <div className="text-center py-3">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center gap-2.5">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  <span className="text-emerald-900 font-semibold text-sm">
                    A password reset link has been sent to your email. Check your inbox to set a new password.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPasswordSuccess(false)}
                  className="mt-4 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  Try again
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label htmlFor="pw-cur-pw" className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="pw-cur-pw"
                      type={showCurrentPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your current password"
                      className="studio-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-sm"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      disabled={passwordLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full bg-foreground hover:bg-neutral-800 text-primary-foreground py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 group disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>{passwordLoading ? 'Sending reset link...' : 'Send Password Reset Link'}</span>
                  {!passwordLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
