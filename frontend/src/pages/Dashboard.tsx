import { Link } from 'react-router-dom'
import {
  Plus,
  ArrowRight,
  ExternalLink,
  Trash2,
  Edit3,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  Wand2,
  Globe,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { apiClient } from '../lib/apiClient'
import { getPortfolioPublicUrl } from '../lib/portfolioUrl'
import type { Portfolio } from '../types/portfolio'
import { useSEO } from '../hooks/useSEO'
import { getTemplatePalette } from '../lib/templateMeta'
import { getTemplateById } from '../components/templates'

export default function Dashboard() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useSEO({ title: 'Dashboard', noIndex: true })

  useEffect(() => {
    const fetchPortfolios = async () => {
      try {
        const data = await apiClient.request<Portfolio[]>('/portfolios')
        setPortfolios(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchPortfolios()
  }, [])

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!window.confirm('Are you sure you want to delete this portfolio? This action cannot be undone.')) {
      return
    }

    try {
      await apiClient.request(`/portfolios/${id}`, { method: 'DELETE' })
      setPortfolios((prev) => prev.filter((p) => p.id !== id))
    } catch (err) {
      console.error('Failed to delete portfolio:', err)
      alert('Failed to delete portfolio. Please try again.')
    }
  }

  const handleUnpublish = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (
      !window.confirm(
        'Are you sure you want to unpublish this portfolio? It will no longer be visible to the public, but the URL will remain reserved for you.'
      )
    ) {
      return
    }

    try {
      await apiClient.request(`/portfolios/${id}/unpublish`, { method: 'POST' })
      setPortfolios((prev) => prev.map((p) => (p.id === id ? { ...p, isPublished: false } : p)))
    } catch (err) {
      console.error('Failed to unpublish portfolio:', err)
      alert('Failed to unpublish portfolio. Please try again.')
    }
  }

  const handleCopyLink = (slug: string, id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const url = getPortfolioPublicUrl(slug)
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2500)
  }

  const publishedCount = portfolios.filter((p) => p.isPublished).length

  if (loading) {
    return (
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 animate-pulse">
          <div className="space-y-2.5">
            <div className="h-9 w-64 bg-muted rounded-xl" />
            <div className="h-4 w-52 bg-muted rounded-md" />
          </div>
          <div className="h-11 w-40 bg-muted rounded-full" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-shimmer h-[220px] rounded-2xl border border-border" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
            Workspace
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-foreground tracking-tight mt-0.5">
            Your Studio Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage, customize, and publish your interactive portfolio websites
          </p>
        </div>

        <Link
          to="/upload"
          className="group inline-flex items-center justify-center gap-2 bg-foreground hover:bg-neutral-800 text-primary-foreground px-5 py-3 rounded-full font-semibold text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
          <span>New Portfolio</span>
        </Link>
      </div>

      {/* Balanced 3-Column Metrics Row */}
      {portfolios.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="studio-card p-5 rounded-2xl">
            <span className="font-mono text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              Portfolios
            </span>
            <span className="text-2xl sm:text-3xl font-display font-extrabold text-foreground mt-1 block">
              {portfolios.length}
            </span>
          </div>
          <div className="studio-card p-5 rounded-2xl">
            <span className="font-mono text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              Live Sites
            </span>
            <span className="text-2xl sm:text-3xl font-display font-extrabold text-emerald-700 mt-1 block">
              {publishedCount}
            </span>
          </div>
          <div className="studio-card p-5 rounded-2xl col-span-2 sm:col-span-1 flex flex-col justify-between">
            <span className="font-mono text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              AI Status
            </span>
            <span className="text-sm font-bold text-foreground mt-2 inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
              Copilot Ready
            </span>
          </div>
        </div>
      )}

      {portfolios.length === 0 ? (
        <div className="studio-card rounded-3xl p-10 sm:p-16 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-surface-subtle rounded-2xl border border-border flex items-center justify-center mb-5 text-foreground">
            <Wand2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground mb-2.5">
            No portfolios created yet
          </h2>
          <p className="text-muted-foreground mb-7 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
            Upload your resume or try a sample profile to generate your interactive AI portfolio website in seconds.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            <Link
              to="/upload"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-foreground hover:bg-neutral-800 text-primary-foreground px-7 py-3.5 rounded-full font-semibold text-sm transition-colors group"
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>Create Your First Portfolio</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface-subtle hover:bg-muted text-foreground border border-border px-6 py-3.5 rounded-full font-semibold text-sm transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Explore Demo</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {portfolios.map((portfolio) => {
            const palette = getTemplatePalette(portfolio.templateId)
            const themeName = getTemplateById(portfolio.templateId).name
            return (
              <article
                key={portfolio.id}
                className="group studio-card rounded-2xl overflow-hidden flex flex-col justify-between hover:border-border-strong transition-colors"
              >
                {/* Theme accent header bar */}
                <div
                  className="h-2 w-full"
                  style={{ backgroundColor: palette.accent }}
                  aria-hidden="true"
                />

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Top Status & Quick Actions */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold border ${
                          portfolio.isPublished
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-surface-subtle text-muted-foreground border-border'
                        }`}
                      >
                        {portfolio.isPublished ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                            <span>Live</span>
                          </>
                        ) : (
                          'Draft'
                        )}
                      </span>

                      <div className="flex items-center gap-1">
                        {portfolio.isPublished && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => handleCopyLink(portfolio.slug, portfolio.id, e)}
                              className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                              title="Copy live link"
                              aria-label="Copy live link"
                            >
                              {copiedId === portfolio.id ? (
                                <Check className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleUnpublish(portfolio.id, e)}
                              className="text-muted-foreground hover:text-amber-700 transition-colors p-1.5 rounded-lg hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                              title="Unpublish portfolio"
                              aria-label="Unpublish portfolio"
                            >
                              <EyeOff className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleDelete(portfolio.id, e)}
                          className="text-muted-foreground hover:text-red-700 transition-colors p-1.5 rounded-lg hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          title="Delete portfolio"
                          aria-label="Delete portfolio"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Slug & Domain */}
                    <h2 className="font-display font-extrabold text-xl text-foreground mb-1 truncate">
                      {portfolio.slug || 'Untitled Portfolio'}
                    </h2>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground mb-3">
                      <Globe className="w-3 h-3 shrink-0" />
                      <span className="truncate">{portfolio.slug || 'draft'}.portfolyo.works</span>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-5 leading-relaxed min-h-[2.75rem]">
                      {portfolio.headline || 'Interactive Resume Portfolio'}
                    </p>
                  </div>

                  <div>
                    {/* Theme pill */}
                    <div className="flex items-center gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground bg-surface-subtle border border-border px-2.5 py-1 rounded-md">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: palette.accent }}
                          aria-hidden="true"
                        />
                        {themeName}
                      </span>
                    </div>

                    {/* Card Action Row */}
                    <div className="flex gap-2.5 pt-4 border-t border-border">
                      <Link
                        to={`/editor/${portfolio.id}`}
                        className="flex-1 flex items-center justify-center gap-2 bg-foreground hover:bg-neutral-800 text-primary-foreground py-2.5 rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Open Studio</span>
                      </Link>
                      {portfolio.isPublished && (
                        <a
                          href={`${getPortfolioPublicUrl(portfolio.slug)}?preview=true`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 bg-surface-subtle hover:bg-muted text-foreground border border-border py-2.5 rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <span>View</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
