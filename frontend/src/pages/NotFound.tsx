import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { BrandMark } from '../components/common/BrandMark'

export default function NotFound() {
  useSEO({
    title: 'Page Not Found',
    description: 'The page you are looking for does not exist.',
  })

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative overflow-hidden">
      <div className="fixed inset-0 bg-studio-grid pointer-events-none opacity-60 z-0" aria-hidden="true" />

      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto w-full flex items-center">
          <BrandMark to="/" />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 relative z-10 w-full py-16">
        <div className="max-w-lg mx-auto studio-card rounded-3xl p-8 sm:p-12 flex flex-col items-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-5">
            Error 404
          </span>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-3">
            Page not found
          </h1>

          <p className="text-muted-foreground text-sm sm:text-base mb-8 leading-relaxed">
            The page you are looking for does not exist or has been moved.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center w-full">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface text-foreground border border-border-strong hover:bg-surface-subtle px-5 py-3 rounded-full font-semibold text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go Back</span>
            </button>
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-foreground text-primary-foreground hover:bg-neutral-800 px-6 py-3 rounded-full font-semibold text-sm transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
