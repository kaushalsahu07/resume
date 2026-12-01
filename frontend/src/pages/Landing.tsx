import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileUp,
  ArrowRight,
  Eye,
  LogOut,
  CheckCircle2,
  Zap,
  Shield,
  Globe,
  ChevronDown,
  Smartphone,
  Palette,
  Wand2,
  Check,
  Cpu,
  ArrowUpRight,
  X,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useSEO } from '../hooks/useSEO'
import { templates, getTemplateById } from '../components/templates'
import { mockPortfolio } from '../data/mockPortfolio'
import { sanitizePortfolioLinks } from '../lib/portfolioUrl'
import { BrandMark } from '../components/common/BrandMark'
import PreviewFrame from '../components/common/PreviewFrame'
import { getTemplatePalette } from '../lib/templateMeta'

export default function Landing() {
  const { user, logout } = useAuth()
  const [activePreviewTemplate, setActivePreviewTemplate] = useState<string>('cosmic-violet')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  useSEO({
    title: 'Turn Your Resume into a Stunning Portfolio in Seconds',
    description:
      'Upload your resume (PDF or DOCX) and let AI instantly generate a beautiful, interactive portfolio website. Choose from 8 designer templates, customize everything, and publish with a shareable link.',
    canonicalUrl: 'https://portfolyo.works/',
  })

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const faqs = [
    {
      q: 'What file formats can I upload?',
      a: 'PortfoliAI supports standard PDF (.pdf) and Microsoft Word (.docx) resumes up to 10MB. Our parser reads single and multi-column formats to preserve your content.',
    },
    {
      q: 'Can I customize the generated portfolio?',
      a: 'Yes. Switch between all 8 designer themes, edit any text or project manually in our visual studio, or ask the AI Copilot to rewrite descriptions, highlight metrics, or reorder sections.',
    },
    {
      q: 'Do I need any coding or web hosting knowledge?',
      a: 'None at all. Once you upload your resume, PortfoliAI handles structured data extraction, responsive styling, and instant hosting on a custom shareable URL in seconds.',
    },
    {
      q: 'Can I test it before creating an account?',
      a: "Yes. You can explore the full interactive demo with real live portfolios or click a sample profile in the upload studio after signing in.",
    },
    {
      q: 'Can I get a custom shareable URL?',
      a: 'You get a free permanent shareable URL (yourname.portfolyo.works). You can share it directly on job applications, LinkedIn, and email signatures.',
    },
  ]

  const ActiveTemplate = getTemplateById(activePreviewTemplate).component
  const activePalette = getTemplatePalette(activePreviewTemplate)

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative overflow-x-hidden">
      {/* Subtle architectural paper grid */}
      <div className="fixed inset-0 bg-studio-grid pointer-events-none opacity-65 z-0" aria-hidden="true" />

      {/* Top Studio Navbar */}
      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-4">
          <BrandMark to="/" />

          <nav className="flex items-center gap-2 sm:gap-4 shrink-0" aria-label="Primary navigation">
            <Link
              to="/demo"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors px-2.5 sm:px-3 py-1.5 rounded-lg hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">Live Showcase</span>
              <span className="sm:hidden">Demo</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="text-xs sm:text-sm font-semibold text-foreground bg-surface hover:bg-surface-subtle px-3.5 py-2 rounded-full border border-border-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 rounded-full bg-surface border border-border hover:border-border-strong text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  title="Log Out"
                  aria-label="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-2.5">
                <Link
                  to="/login"
                  className="text-xs sm:text-sm font-semibold text-foreground hover:bg-surface-subtle px-3 py-2 rounded-full transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="text-xs sm:text-sm font-semibold bg-foreground text-primary-foreground px-4 sm:px-5 py-2 rounded-full hover:bg-neutral-800 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative z-10">
        {/* Hero Section — Balanced above the fold with immediate live preview */}
        <section className="px-4 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 max-w-6xl mx-auto w-full">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-foreground mb-5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
              <span>Resume-to-Portfolio Studio</span>
              <span className="text-border-strong" aria-hidden="true">|</span>
              <span className="text-blue-700 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Powered by AI
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08] text-balance">
              Turn your static resume into an{' '}
              <span className="text-blue-600">interactive portfolio.</span>
            </h1>

            <p className="mt-4 sm:mt-5 text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Upload your PDF or DOCX resume. PortfoliAI extracts your experience, projects,
              and skills into an editable, live-preview portfolio site in seconds.
            </p>

            {/* Primary CTA Row */}
            <div className="mt-7 flex flex-col items-center">
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-center w-full sm:w-auto">
                <Link
                  to={user ? '/upload' : '/register'}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-foreground hover:bg-neutral-800 text-primary-foreground px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Upload Your Resume</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/demo"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-subtle text-foreground border border-border-strong px-6 py-3.5 rounded-full font-semibold text-sm sm:text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Live Demo</span>
                </Link>
              </div>
              {!user && (
                <p className="mt-2.5 text-xs text-muted-foreground font-medium">
                  Free account required to save and publish your portfolio
                </p>
              )}
            </div>

            {/* Trust Micro-tags */}
            <div className="mt-6 flex flex-wrap justify-center items-center gap-2.5 text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 bg-surface px-3 py-1 rounded-full border border-border">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> No coding required
              </span>
              <span className="inline-flex items-center gap-1.5 bg-surface px-3 py-1 rounded-full border border-border">
                <Zap className="w-3.5 h-3.5 text-amber-600" /> Ready in under 10s
              </span>
              <span className="inline-flex items-center gap-1.5 bg-surface px-3 py-1 rounded-full border border-border">
                <Shield className="w-3.5 h-3.5 text-blue-600" /> Free custom link
              </span>
            </div>
          </div>

          {/* Interactive Live Preview Studio Frame */}
          <div className="mt-10 sm:mt-12 studio-card rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-foreground/90 shadow-xl">
            {/* Browser Chrome + All-8 Theme Switcher */}
            <div className="bg-surface border-b border-border px-3 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center justify-between lg:justify-start gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="inline-flex items-center gap-1.5 bg-surface-subtle border border-border px-3 py-1 rounded-full text-xs font-mono font-medium text-foreground">
                  <Globe className="w-3 h-3 text-muted-foreground shrink-0" />
                  <span>jane.portfolyo.works</span>
                </div>
                <span className="text-[11px] font-medium text-muted-foreground hidden sm:inline lg:hidden">
                  {activePalette.styleLabel}
                </span>
              </div>

              <div
                className="overflow-x-auto no-scrollbar"
                role="tablist"
                aria-label="Preview portfolio themes"
              >
                <div className="flex items-center gap-1 bg-surface-subtle p-1 rounded-xl border border-border min-w-max">
                  {templates.map((t) => {
                    const p = getTemplatePalette(t.id)
                    const active = activePreviewTemplate === t.id
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActivePreviewTemplate(t.id)}
                        className={`px-2 sm:px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          active
                            ? 'bg-foreground text-primary-foreground shadow-2xs'
                            : 'text-muted-foreground hover:text-foreground hover:bg-surface'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: p.accent }}
                          aria-hidden="true"
                        />
                        <span>{t.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Real Scrollable Iframe Preview */}
            <div className="w-full h-[420px] sm:h-[480px] md:h-[540px] bg-surface-subtle relative">
              <PreviewFrame
                className="w-full h-full border-0 block"
                title={`Live preview of ${getTemplateById(activePreviewTemplate).name} portfolio theme`}
              >
                <ActiveTemplate
                  key={activePreviewTemplate}
                  portfolio={sanitizePortfolioLinks({
                    ...mockPortfolio,
                    templateId: activePreviewTemplate,
                  })}
                />
              </PreviewFrame>
            </div>

            {/* Showcase Footer Bar */}
            <div className="px-4 sm:px-5 py-3 bg-surface border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                <span>
                  Interactive Live Preview ({getTemplateById(activePreviewTemplate).name} theme) — scroll inside frame
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Link
                  to="/demo"
                  className="flex-1 sm:flex-initial text-center text-xs font-semibold text-foreground bg-surface-subtle hover:bg-muted border border-border px-3.5 py-2 rounded-full transition-colors inline-flex items-center justify-center gap-1 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Full Screen Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
                <Link
                  to={user ? '/upload' : '/register'}
                  className="flex-1 sm:flex-initial text-center text-xs font-semibold bg-foreground hover:bg-neutral-800 text-primary-foreground px-4 py-2 rounded-full transition-colors inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Use This Template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Architectural Capabilities Strip */}
        <section className="border-y border-border bg-surface">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border">
            <div className="p-6 sm:p-7">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 block">
                01 / Speed
              </span>
              <span className="font-display text-xl sm:text-2xl font-extrabold text-foreground mt-1 block">
                Under 10s
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground mt-1 block">
                AI resume extraction & layout
              </span>
            </div>
            <div className="p-6 sm:p-7">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 block">
                02 / Themes
              </span>
              <span className="font-display text-xl sm:text-2xl font-extrabold text-foreground mt-1 block">
                {templates.length} Designer Themes
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground mt-1 block">
                Switch styles with one click
              </span>
            </div>
            <div className="p-6 sm:p-7">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 block">
                03 / Layout
              </span>
              <span className="font-display text-xl sm:text-2xl font-extrabold text-foreground mt-1 block">
                Responsive
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground mt-1 block">
                Tuned for phone, tablet & desktop
              </span>
            </div>
            <div className="p-6 sm:p-7">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 block">
                04 / Control
              </span>
              <span className="font-display text-xl sm:text-2xl font-extrabold text-foreground mt-1 block">
                Private by Default
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground mt-1 block">
                Publish or unpublish anytime
              </span>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-6xl mx-auto w-full">
          <div className="max-w-2xl mb-10 sm:mb-14">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
              Simple Workflow
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mt-2">
              From static PDF to live portfolio in 3 steps
            </h2>
            <p className="mt-2.5 text-muted-foreground text-sm sm:text-base">
              Upload your existing resume, let AI structure your career history, and publish on your own link.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <div className="studio-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-border-strong transition-colors">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-foreground">
                    <FileUp className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">STEP 01</span>
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-2">
                  1. Upload Resume
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  Drag and drop your PDF or DOCX resume. Our parser reads single and multi-column layouts accurately.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground bg-surface-subtle px-3 py-2 rounded-xl border border-border">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>PDF & DOCX up to 10MB</span>
              </div>
            </div>

            <div className="studio-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-border-strong transition-colors">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-foreground">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">STEP 02</span>
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-2">
                  2. AI Structuring
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  Our models structure work experience, measurable impact, tech stacks, projects, and education cleanly.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground bg-surface-subtle px-3 py-2 rounded-xl border border-border">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Structured career extraction</span>
              </div>
            </div>

            <div className="studio-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-border-strong transition-colors">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-foreground">
                    <Globe className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">STEP 03</span>
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-2">
                  3. Live & Share
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  Refine content in real time with AI Copilot or the manual form, pick a theme, and publish your custom URL.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground bg-surface-subtle px-3 py-2 rounded-xl border border-border">
                <Zap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>One-click live publishing</span>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Section */}
        <section className="py-16 sm:py-20 px-4 sm:px-8 border-t border-border bg-surface/70">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                The PortfoliAI Advantage
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mt-2">
                Why static resumes fall flat
              </h2>
              <p className="mt-2 text-muted-foreground text-sm sm:text-base">
                Recruiters spend seconds skimming static documents. A structured interactive site lets your work speak immediately.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 items-stretch">
              {/* Static Resume */}
              <div className="bg-surface-subtle rounded-2xl p-6 sm:p-8 border border-border flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground bg-muted px-3 py-1 rounded-full">
                      Traditional Way
                    </span>
                    <span className="text-xs font-mono font-medium text-muted-foreground">PDF / Paper</span>
                  </div>
                  <h3 className="font-display font-bold text-2xl text-foreground mb-4">
                    Static Black & White Resume
                  </h3>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>Flat text with no interactive project previews or live links</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>Requires downloading awkward email attachments on mobile</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>No quick way to switch visual presentation per role</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>Tedious to re-export every time you ship a new project</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-8 pt-4 border-t border-border text-xs text-muted-foreground font-medium">
                  Average initial skim: ~6 seconds
                </div>
              </div>

              {/* PortfoliAI Modern Portfolio */}
              <div className="bg-surface rounded-2xl p-6 sm:p-8 border-2 border-foreground shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-foreground bg-foreground px-3 py-1 rounded-full">
                      PortfoliAI Way
                    </span>
                    <span className="text-xs font-mono font-semibold text-blue-700">Interactive Web App</span>
                  </div>
                  <h3 className="font-display font-extrabold text-2xl text-foreground mb-4">
                    Live Dynamic Portfolio Site
                  </h3>
                  <ul className="space-y-3 text-sm text-foreground font-medium">
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Interactive project links, tech stack badges & code repos</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        Instant shareable URL (<span className="font-mono text-blue-700">you.portfolyo.works</span>)
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>AI Copilot to refine descriptions, highlight metrics & switch themes</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Responsive layout tuned for phones, tablets & desktops</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-8 pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-semibold text-foreground">
                  <span>Stand out to hiring managers</span>
                  <div className="flex flex-col items-start sm:items-end gap-1">
                    <Link
                      to={user ? '/upload' : '/register'}
                      className="text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 group"
                    >
                      <span>Create now</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    {!user && (
                      <span className="text-[11px] text-muted-foreground font-normal leading-none">
                        Free account required
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid (6 Cards) */}
        <section className="py-16 sm:py-20 px-4 sm:px-8 border-t border-border">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                Studio Capabilities
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mt-2">
                Built to turn career history into a live site
              </h2>
              <p className="mt-2 text-muted-foreground text-sm sm:text-base">
                Skip tedious page builders and boilerplate setup. PortfoliAI pairs AI parsing with hands-on visual editing.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: Zap,
                  title: 'Instant AI Extraction',
                  desc: 'Deep parsing extracts jobs, accomplishments, education, and skills in under 10 seconds.',
                },
                {
                  icon: Wand2,
                  title: 'AI Copilot Editor',
                  desc: 'Chat naturally with AI to refine bullet points, rewrite summaries, or change themes on the fly.',
                },
                {
                  icon: Globe,
                  title: 'Free Custom Subdomain',
                  desc: 'Claim your own shareable live link (name.portfolyo.works) for applications and LinkedIn.',
                },
                {
                  icon: Smartphone,
                  title: 'Mobile & Tablet Optimized',
                  desc: 'Every portfolio template adapts cleanly across mobile, tablet, and desktop screens.',
                },
                {
                  icon: Palette,
                  title: 'Curated Designer Themes',
                  desc: `Switch between ${templates.length} distinct themes including Minimal, Dark Grid, Cosmic Violet, and Editorial.`,
                },
                {
                  icon: Shield,
                  title: 'Private & Secure',
                  desc: 'Your resumes are processed securely. Keep drafts private or publish and unpublish anytime.',
                },
              ].map((feat) => {
                const Icon = feat.icon
                return (
                  <div
                    key={feat.title}
                    className="studio-card rounded-2xl p-6 hover:border-border-strong transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-surface-subtle border border-border flex items-center justify-center text-foreground mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-foreground mb-1.5">
                      {feat.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{feat.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 sm:py-20 px-4 sm:px-8 border-t border-border bg-surface/60">
          <div className="max-w-3xl mx-auto w-full">
            <div className="text-center mb-10">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                Questions & Answers
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mt-2">
                Frequently Asked Questions
              </h2>
              <p className="mt-2 text-muted-foreground text-sm sm:text-base">
                Everything you need to know about getting started
              </p>
            </div>

            <div className="divide-y divide-border border border-border rounded-2xl bg-surface overflow-hidden">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleFaq(idx)}
                      className="w-full px-5 sm:px-6 py-4.5 text-left font-semibold text-foreground flex justify-between items-center gap-4 hover:bg-surface-subtle/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                    >
                      <span className="text-sm sm:text-base font-display font-bold">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground transition-transform duration-200 shrink-0 ${
                          isOpen ? 'rotate-180 text-foreground' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 text-muted-foreground text-sm leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="py-14 sm:py-20 px-4 sm:px-8">
          <div className="max-w-5xl mx-auto bg-foreground text-primary-foreground rounded-3xl p-8 sm:p-14 text-center relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-300 mb-5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Instant Setup • Free Subdomain Hosting</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 leading-tight text-white">
                Ready to transform your resume?
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base max-w-lg mx-auto mb-8 leading-relaxed">
                Join engineers, designers, and creators presenting their work with interactive AI portfolios.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                <Link
                  to={user ? '/upload' : '/register'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-foreground hover:bg-neutral-100 px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Get Started for Free</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/demo"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3.5 rounded-full font-semibold text-sm sm:text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Live Demo</span>
                </Link>
              </div>
              {!user && (
                <p className="mt-4 text-xs text-neutral-300 font-medium">
                  Creating a free account lets you edit, save, and publish anytime
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Colophon Footer */}
      <footer className="py-8 border-t border-border bg-surface relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandMark to="/" size="sm" />
          <p className="text-xs text-muted-foreground text-center">
            &copy; {new Date().getFullYear()} PortfoliAI. Built for creators & engineers worldwide.
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-muted-foreground">
            <Link to="/demo" className="hover:text-foreground transition-colors">
              Demo
            </Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link to="/register" className="hover:text-foreground transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
