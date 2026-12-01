import { Link } from 'react-router-dom'
import { ArrowLeft, Shield } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { BrandMark } from '../components/common/BrandMark'

export default function Privacy() {
  useSEO({ title: 'Privacy Policy' })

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
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Legal
              </span>
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-foreground tracking-tight">
                Privacy Policy
              </h1>
            </div>
          </div>

          <div className="space-y-6 text-muted-foreground text-sm sm:text-base leading-relaxed">
            <p className="text-foreground font-medium">
              At PortfoliAI, we believe in being completely transparent about your data. Here is what we collect, how we save it, and our guarantee to you.
            </p>

            <div>
              <h2 className="text-lg font-display font-bold text-foreground mb-3">What Data We Collect & Save</h2>
              <ul className="space-y-2.5 list-disc pl-5">
                <li>
                  <strong className="text-foreground">Account Information:</strong> Your name and email address when you register.
                </li>
                <li>
                  <strong className="text-foreground">Resume Data:</strong> The text extracted from resumes you upload. This is used solely to generate your portfolio website.
                </li>
                <li>
                  <strong className="text-foreground">Portfolio Content:</strong> Any manual edits you make to your portfolio in the Studio Editor (e.g., changing job descriptions, updating skills).
                </li>
              </ul>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
              <h2 className="text-base font-display font-bold text-emerald-950 mb-1.5">Our Data Promise</h2>
              <p className="text-emerald-900 text-sm m-0">
                <strong>We will never sell your data to third parties.</strong> Your professional history belongs to you. We only use your information to provide and improve the PortfoliAI service.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-display font-bold text-foreground mb-3">Your Rights</h2>
              <ul className="space-y-2.5 list-disc pl-5">
                <li>
                  You can unpublish your portfolio at any time, making it completely inaccessible to the public immediately. When you unpublish, the custom domain URL remains exclusively reserved for you and will not be available to others.
                </li>
                <li>
                  If you permanently delete a portfolio from your dashboard, only then will its domain name become available for others to claim.
                </li>
                <li>
                  You can request account deletion, which will wipe all associated data from our servers.
                </li>
              </ul>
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
