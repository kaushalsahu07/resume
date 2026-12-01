import { Link } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { BrandMark } from '../components/common/BrandMark'

export default function Terms() {
  useSEO({ title: 'Terms of Service' })

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between border-b border-border bg-surface/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
          <BrandMark to="/" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 py-12 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto studio-card rounded-3xl p-7 sm:p-12">
          <div className="flex items-center gap-3.5 mb-8">
            <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border text-foreground flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Legal
              </span>
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-foreground tracking-tight">
                Terms of Service
              </h1>
            </div>
          </div>

          <div className="space-y-6 text-muted-foreground text-sm sm:text-base leading-relaxed">
            <p className="text-foreground font-medium">
              Welcome to PortfoliAI. By using our service, you agree to these terms.
            </p>

            <div>
              <h2 className="text-lg font-display font-bold text-foreground mb-2">Acceptable Use</h2>
              <p>
                You agree to only upload content (like resumes) that you own or have the right to use. PortfoliAI is intended for professional portfolios; do not host illegal, explicit, or malicious content on our platform.
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
              <h2 className="text-base font-display font-bold text-emerald-950 mb-1.5">Your Content & Privacy</h2>
              <p className="text-emerald-900 text-sm m-0">
                <strong>We respect your privacy.</strong> As outlined in our{' '}
                <Link to="/privacy" className="underline font-semibold">
                  Privacy Policy
                </Link>
                , we will never sell your personal data or uploaded resume content. The data we collect is used strictly to power and improve your portfolio.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-display font-bold text-foreground mb-2">
                Portfolio Unpublishing and Domain Names
              </h2>
              <p>
                You retain the right to unpublish your portfolio at any time. Unpublishing hides your portfolio from the public while securely reserving your custom domain name exclusively for your account. The domain name will only become available for other users to claim if you permanently delete the portfolio.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-display font-bold text-foreground mb-2">Service Availability</h2>
              <p>
                We strive to keep PortfoliAI online and functional, but we provide the service "as is". We reserve the right to modify, pause, or discontinue features.
              </p>
            </div>

            <p className="text-xs font-mono text-muted-foreground pt-6 border-t border-border">
              Last updated: October 2026
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
