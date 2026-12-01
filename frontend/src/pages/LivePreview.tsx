import { useState, useEffect } from 'react'
import { getTemplateById } from '../components/templates'
import type { Portfolio } from '../types/portfolio'
import { sanitizePortfolioLinks } from '../lib/portfolioUrl'

export default function LivePreview() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'UPDATE_PORTFOLIO' && e.data?.portfolio) {
        setPortfolio(e.data.portfolio)
      }
    }

    window.addEventListener('message', handleMessage)
    window.parent.postMessage({ type: 'PREVIEW_READY' }, '*')

    return () => window.removeEventListener('message', handleMessage)
  }, [])

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <span className="w-2 h-2 bg-foreground rounded-full animate-pulse" />
          <span>Syncing preview...</span>
        </div>
      </div>
    )
  }

  const activeTemplateId = portfolio.templateId || (portfolio as any).template_id || 'dark-grid'
  const Template = getTemplateById(activeTemplateId).component

  return <Template portfolio={sanitizePortfolioLinks(portfolio)} />
}
