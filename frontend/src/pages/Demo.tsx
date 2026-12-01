import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Wand2 } from 'lucide-react'
import { templates, getTemplateById } from '../components/templates'
import { useSEO } from '../hooks/useSEO'
import { sanitizePortfolioLinks } from '../lib/portfolioUrl'
import { mockPortfolio } from '../data/mockPortfolio'
import { getTemplatePalette } from '../lib/templateMeta'

export default function Demo() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('dark-grid')

  useSEO({
    title: 'Live Demo: Preview Portfolio Templates',
    description:
      "Explore PortfoliAI's designer portfolio templates with a live interactive demo. See how your resume transforms into a website.",
    canonicalUrl: 'https://portfolyo.works/demo',
  })

  const ActiveTemplateComponent = getTemplateById(selectedTemplateId).component

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Studio Demo Header */}
      <header className="bg-surface/95 backdrop-blur-md border-b border-border px-3 sm:px-6 h-14 shrink-0 z-50 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-semibold text-xs sm:text-sm transition-colors group shrink-0 px-2.5 py-1.5 rounded-lg hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden md:inline">Back</span>
        </Link>

        {/* Scrollable Theme Switcher */}
        <div
          className="flex items-center gap-1 bg-surface-subtle p-1 rounded-full border border-border overflow-x-auto no-scrollbar max-w-[62vw] sm:max-w-[64vw] lg:max-w-none"
          role="tablist"
          aria-label="Portfolio themes"
        >
          {templates.map((t) => {
            const palette = getTemplatePalette(t.id)
            const active = selectedTemplateId === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTemplateId(t.id)}
                className={`px-3 py-1.5 rounded-full font-semibold text-xs transition-colors whitespace-nowrap inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-foreground text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface/80'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: palette.accent }}
                  aria-hidden="true"
                />
                <span>{t.name}</span>
              </button>
            )
          })}
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center gap-1.5 bg-foreground hover:bg-neutral-800 text-primary-foreground px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full font-semibold text-xs sm:text-sm shadow-xs transition-colors shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Use This Theme</span>
          <span className="sm:hidden">Use</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </header>

      {/* Isolated Scroll Viewport so template sticky headers stay below the studio bar */}
      <main className="flex-1 w-full overflow-y-auto">
        <ActiveTemplateComponent
          portfolio={sanitizePortfolioLinks({ ...mockPortfolio, templateId: selectedTemplateId })}
        />
      </main>
    </div>
  )
}
