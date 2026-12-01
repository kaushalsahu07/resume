import { useEffect, useState, useMemo } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { apiClient } from '../lib/apiClient'
import type { Portfolio } from '../types/portfolio'
import { getTemplateById } from '../components/templates'
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react'
import { useSEO, buildPortfolioJsonLd } from '../hooks/useSEO'
import { sanitizePortfolioLinks } from '../lib/portfolioUrl'
import { mockPortfolio } from '../data/mockPortfolio'
import { BrandMark } from '../components/common/BrandMark'

export function getSubdomainFromHostname(hostname = window.location.hostname): string | null {
  const parts = hostname.split('.')
  if (parts.length >= 2 && !hostname.match(/^\d+\.\d+\.\d+\.\d+$/)) {
    const isLocalhost = hostname.includes('localhost')
    if (isLocalhost && parts.length >= 2 && parts[0] !== 'localhost') {
      return parts[0].toLowerCase()
    }

    const isPaas =
      hostname.endsWith('.onrender.com') ||
      hostname.endsWith('.netlify.app') ||
      hostname.endsWith('.pages.dev')

    if (!isLocalhost && parts.length >= 3 && !isPaas) {
      const sub = parts[0].toLowerCase()
      if (!['www', 'app', 'api', 'admin', 'portfolio', 'portfolyo'].includes(sub)) {
        return sub
      }
    }
  }
  return null
}

export default function PublicPortfolio({ subdomainSlug }: { subdomainSlug?: string }) {
  const { slug: paramSlug } = useParams()
  const [searchParams] = useSearchParams()
  const isPreview = searchParams.get('preview') === 'true'
  const slug = subdomainSlug || paramSlug || getSubdomainFromHostname()
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [loading, setLoading] = useState(() => Boolean(slug))
  const [error, setError] = useState(() => !slug)

  useEffect(() => {
    if (!slug) return

    if (slug.toLowerCase() === 'jane') {
      setPortfolio({ ...mockPortfolio, templateId: 'cosmic-violet' })
      setLoading(false)
      return
    }

    const fetchPortfolio = async () => {
      try {
        const data = await apiClient.request<Portfolio>(`/p/${slug}?preview=${isPreview}`)
        setPortfolio(data)
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    fetchPortfolio()
  }, [slug, isPreview])

  const jsonLd = useMemo(() => {
    if (!portfolio) return undefined
    return buildPortfolioJsonLd({
      slug: slug || '',
      headline: portfolio.headline || undefined,
      summary: portfolio.summary || undefined,
      experience: portfolio.experience,
      education: portfolio.education,
      skills: portfolio.skills,
      links: portfolio.links,
    })
  }, [portfolio, slug])

  useSEO({
    title: portfolio?.headline || `${slug}'s Portfolio`,
    description: portfolio?.summary || `Professional portfolio of ${slug} — built with PortfoliAI`,
    canonicalUrl: `https://portfolyo.works/p/${slug}`,
    ogType: 'profile',
    jsonLd,
  })

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground font-medium">
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-surface border border-border shadow-xs text-sm">
          <Loader2 className="w-4 h-4 text-foreground animate-spin" />
          <span>Loading portfolio...</span>
        </div>
      </div>
    )
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground text-center p-6">
        <div className="max-w-md w-full studio-card rounded-3xl p-8 sm:p-10 flex flex-col items-center">
          <div className="mb-6">
            <BrandMark to="/" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground mb-2.5 tracking-tight">
            Portfolio Not Found
          </h1>
          <p className="text-muted-foreground mb-7 leading-relaxed text-sm sm:text-base">
            The portfolio you're looking for doesn't exist yet or has not been published to the public.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-foreground hover:bg-neutral-800 text-primary-foreground px-6 py-3 rounded-full font-semibold text-sm shadow-xs transition-colors"
          >
            <span>Create Your Own with PortfoliAI</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    )
  }

  const activeTemplateId = portfolio.templateId || (portfolio as any).template_id || 'dark-grid'
  const TemplateComponent = getTemplateById(activeTemplateId)?.component

  return (
    <div className="min-h-screen relative">
      {TemplateComponent ? (
        <TemplateComponent portfolio={sanitizePortfolioLinks(portfolio)} />
      ) : (
        <div className="p-8 text-center text-red-600">Template not found</div>
      )}

      {/* Floating PortfoliAI badge */}
      <div className="fixed bottom-5 right-5 z-40">
        <a
          href="https://portfolyo.works"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-neutral-950/90 hover:bg-neutral-950 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md shadow-xl border border-white/15 transition-colors group"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400 group-hover:rotate-12 transition-transform" />
          <span>Made with PortfoliAI</span>
        </a>
      </div>
    </div>
  )
}
