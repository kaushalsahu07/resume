import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Upload as UploadIcon,
  FileText,
  CheckCircle2,
  Loader2,
  X,
  Sparkles,
  Wand2,
  ArrowRight,
  ArrowLeft,
  Check,
  Code2,
  Palette,
  Cpu,
} from 'lucide-react'
import { templates } from '../components/templates'
import { apiClient } from '../lib/apiClient'
import type { Portfolio } from '../types/portfolio'
import { getTemplatePalette } from '../lib/templateMeta'

type UploadState = 'idle' | 'uploading' | 'extracting' | 'structuring' | 'done' | 'error'

const SAMPLE_PERSONAS: Record<string, Portfolio> = {
  engineer: {
    id: 'sample-engineer-' + Date.now(),
    slug: 'alex-engineer',
    templateId: 'dark-grid',
    headline: 'Alex Morgan',
    summary:
      'Senior Full Stack Engineer with 6+ years of experience architecting high-throughput distributed systems and delightful React interfaces. Passionate about developer tooling, performance optimization, and AI applications.',
    isPublished: false,
    education: [
      {
        id: 'e1',
        institution: 'University of California, Berkeley',
        degree: 'B.S. Computer Science',
        startDate: '2015',
        endDate: '2019',
        order: 0,
      },
    ],
    experience: [
      {
        id: 'x1',
        company: 'CloudScale Technologies',
        role: 'Senior Staff Engineer',
        startDate: '2022',
        description:
          'Architected real-time streaming telemetry platform reducing query latency by 55%. Mentored 8 junior engineers and spearheaded TypeScript migration.',
        order: 0,
      },
      {
        id: 'x2',
        company: 'NextGen Apps',
        role: 'Software Engineer',
        startDate: '2019',
        endDate: '2022',
        description:
          'Engineered responsive client web apps, design systems, and resilient REST/GraphQL microservices.',
        order: 1,
      },
    ],
    projects: [
      {
        id: 'p1',
        title: 'PortfoliAI Studio',
        description: 'AI-driven resume parsing and instant portfolio website generation platform.',
        techStack: ['React', 'TypeScript', 'Tailwind CSS', 'FastAPI'],
        link: 'https://github.com',
        order: 0,
      },
      {
        id: 'p2',
        title: 'DataFlow Orchestrator',
        description: 'Distributed workflow manager for streaming ETL workloads with live metrics.',
        techStack: ['Node.js', 'PostgreSQL', 'Docker', 'Redis'],
        order: 1,
      },
    ],
    skills: [
      { id: 's1', name: 'TypeScript' },
      { id: 's2', name: 'React' },
      { id: 's3', name: 'Next.js' },
      { id: 's4', name: 'Node.js' },
      { id: 's5', name: 'PostgreSQL' },
      { id: 's6', name: 'Tailwind CSS' },
      { id: 's7', name: 'Docker' },
      { id: 's8', name: 'AWS' },
    ],
    achievements: [],
    links: [
      { id: 'l1', label: 'GitHub', url: 'https://github.com' },
      { id: 'l2', label: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  },
  designer: {
    id: 'sample-designer-' + Date.now(),
    slug: 'elena-design',
    templateId: 'cosmic-violet',
    headline: 'Elena Vance',
    summary:
      'Lead Product Designer & Design Systems Architect with 7+ years shaping intuitive user experiences for fintech and enterprise SaaS products. Focused on accessibility, micro-interactions, and visual storytelling.',
    isPublished: false,
    education: [
      {
        id: 'e1',
        institution: 'Rhode Island School of Design',
        degree: 'B.F.A. Industrial Design & HCI',
        startDate: '2014',
        endDate: '2018',
        order: 0,
      },
    ],
    experience: [
      {
        id: 'x1',
        company: 'Apex Design Lab',
        role: 'Staff Product Designer',
        startDate: '2021',
        description:
          'Led end-to-end design for core mobile payments flow, elevating 30-day user retention by 38%. Established unified design token system.',
        order: 0,
      },
      {
        id: 'x2',
        company: 'Nova Creative',
        role: 'UI/UX Designer',
        startDate: '2018',
        endDate: '2021',
        description:
          'Crafted multi-brand design systems, interactive prototypes, and conducted usability testing sessions.',
        order: 1,
      },
    ],
    projects: [
      {
        id: 'p1',
        title: 'Aura Design System',
        description: 'Open-source accessible component library with automated Figma tokens integration.',
        techStack: ['Figma', 'React', 'Storybook', 'Tailwind'],
        link: 'https://github.com',
        order: 0,
      },
      {
        id: 'p2',
        title: 'FinFlow Mobile App',
        description: 'Zero-fee international remittance experience designed for intuitive mobile banking.',
        techStack: ['UI/UX', 'Figma', 'Prototyping'],
        order: 1,
      },
    ],
    skills: [
      { id: 's1', name: 'Figma' },
      { id: 's2', name: 'UI/UX Design' },
      { id: 's3', name: 'Design Systems' },
      { id: 's4', name: 'Prototyping' },
      { id: 's5', name: 'User Research' },
      { id: 's6', name: 'Tailwind CSS' },
      { id: 's7', name: 'Accessibility (WCAG)' },
    ],
    achievements: [],
    links: [
      { id: 'l1', label: 'Dribbble', url: 'https://dribbble.com' },
      { id: 'l2', label: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  },
  ai: {
    id: 'sample-ai-' + Date.now(),
    slug: 'marcus-ai',
    templateId: 'fresh-minimal',
    headline: 'Dr. Marcus Chen',
    summary:
      'Machine Learning Research Engineer specializing in Large Language Models, Retrieval-Augmented Generation (RAG), and efficient inference pipelines. Author of 4 top-tier conference publications.',
    isPublished: false,
    education: [
      {
        id: 'e1',
        institution: 'Stanford University',
        degree: 'Ph.D. in Computer Science & AI',
        startDate: '2018',
        endDate: '2022',
        order: 0,
      },
    ],
    experience: [
      {
        id: 'x1',
        company: 'Cortex AI Labs',
        role: 'Senior AI Research Scientist',
        startDate: '2022',
        description:
          'Engineered specialized quantization techniques achieving 4x throughput increase on edge devices.',
        order: 0,
      },
      {
        id: 'x2',
        company: 'DeepScale AI',
        role: 'ML Engineer',
        startDate: '2020',
        endDate: '2022',
        description: 'Trained multi-modal computer vision and transformer models for autonomous robotics.',
        order: 1,
      },
    ],
    projects: [
      {
        id: 'p1',
        title: 'FastRAG Engine',
        description:
          'Sub-millisecond hybrid vector and keyword search retrieval engine for enterprise LLM agents.',
        techStack: ['Python', 'PyTorch', 'Rust', 'Qdrant'],
        link: 'https://github.com',
        order: 0,
      },
    ],
    skills: [
      { id: 's1', name: 'Python' },
      { id: 's2', name: 'PyTorch' },
      { id: 's3', name: 'Transformers' },
      { id: 's4', name: 'CUDA / C++' },
      { id: 's5', name: 'LangChain' },
      { id: 's6', name: 'Vector DBs' },
    ],
    achievements: [],
    links: [
      { id: 'l1', label: 'GitHub', url: 'https://github.com' },
      { id: 'l2', label: 'Google Scholar', url: 'https://scholar.google.com' },
    ],
  },
}

const LOADING_MESSAGES = [
  'Uploading your resume securely...',
  'Extracting experience...',
  'Structuring skills...',
  'Formatting education and projects...',
  'Applying designer template...',
  'Finalizing portfolio layout...',
]

export default function Upload() {
  const [file, setFile] = useState<File | null>(null)
  const [state, setState] = useState<UploadState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    const hasDarkGrid = templates.some((t) => t.id === 'dark-grid')
    return hasDarkGrid ? 'dark-grid' : templates[0]?.id || 'dark-grid'
  })
  const [isDragging, setIsDragging] = useState(false)
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0)
  const [progressPercent, setProgressPercent] = useState(0)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const validateAndSetFile = (selected: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    const isDocxOrPdf =
      selected.name.toLowerCase().endsWith('.docx') || selected.name.toLowerCase().endsWith('.pdf')

    if (!validTypes.includes(selected.type) && !isDocxOrPdf) {
      setErrorMsg("Couldn't read that file — please upload a PDF or DOCX file under 10MB")
      return
    }
    if (selected.size > 10 * 1024 * 1024) {
      setErrorMsg('File is too large — please upload a file under 10MB')
      return
    }

    setFile(selected)
    setErrorMsg('')
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (!selected) return
    validateAndSetFile(selected)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) {
      validateAndSetFile(droppedFile)
    }
  }

  const handleTryPersona = async (personaKey: 'engineer' | 'designer' | 'ai') => {
    const targetPortfolio = SAMPLE_PERSONAS[personaKey]
    setState('uploading')
    setLoadingMessageIndex(0)
    setProgressPercent(25)

    try {
      const createdPortfolio = await apiClient.request<Portfolio>('/portfolios', {
        method: 'POST',
        body: JSON.stringify({ ...targetPortfolio, templateId: selectedTemplateId }),
      })

      setLoadingMessageIndex(2)
      setProgressPercent(60)

      setTimeout(() => {
        setLoadingMessageIndex(4)
        setProgressPercent(100)
        setState('done')
        setTimeout(() => {
          navigate(`/editor/${createdPortfolio.id}`, {
            state: { templateId: selectedTemplateId, portfolio: createdPortfolio },
          })
        }, 500)
      }, 600)
    } catch (err: any) {
      setState('error')
      setErrorMsg(err.message || 'Failed to create sample portfolio.')
    }
  }

  const processUpload = async () => {
    if (!file) return
    setState('uploading')
    setLoadingMessageIndex(0)
    setProgressPercent(15)

    let currentIndex = 0
    const interval = setInterval(() => {
      currentIndex++
      if (currentIndex < LOADING_MESSAGES.length) {
        setLoadingMessageIndex(currentIndex)
        setProgressPercent((prev) => Math.min(prev + 80 / LOADING_MESSAGES.length, 95))
      }
    }, 2000)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const portfolio = await apiClient.request<Portfolio>('/resume/upload', {
        method: 'POST',
        body: formData,
      })

      clearInterval(interval)
      setState('done')
      setLoadingMessageIndex(LOADING_MESSAGES.length - 1)
      setProgressPercent(100)

      setTimeout(() => {
        navigate(`/editor/${portfolio.id}`, {
          state: {
            templateId: selectedTemplateId,
            portfolio: { ...portfolio, templateId: selectedTemplateId },
          },
        })
      }, 500)
    } catch (err: any) {
      clearInterval(interval)
      setState('error')
      setErrorMsg(err.message || 'Failed to process resume. Try uploading again or use a sample persona.')
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 sm:px-8 py-10">
      <div className="w-full max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mb-3 px-3 py-1 rounded-full hover:bg-surface"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-foreground tracking-tight">
            Upload Your Resume
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto mt-2 leading-relaxed">
            We extract your career history and generate your interactive portfolio website in seconds.
          </p>
        </div>

        {/* Studio Card */}
        <div className="studio-card rounded-3xl p-6 sm:p-9">
          {state === 'idle' || state === 'error' ? (
            <div className="flex flex-col">
              {errorMsg && (
                <div
                  role="alert"
                  className="w-full bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-2xl mb-6 flex justify-between items-center text-sm font-medium"
                >
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMsg('')}
                    aria-label="Dismiss error"
                    className="p-1 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
                className={`w-full border-2 border-dashed rounded-2xl p-8 sm:p-11 text-center cursor-pointer transition-colors relative overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isDragging
                    ? 'border-foreground bg-surface-subtle'
                    : file
                    ? 'border-foreground bg-surface-subtle/60'
                    : 'border-border-strong hover:border-foreground hover:bg-surface-subtle/40'
                }`}
              >
                {isDragging && (
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-600 to-transparent animate-scanline pointer-events-none opacity-80" />
                )}

                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                />

                <div className="w-14 h-14 bg-surface-subtle border border-border group-hover:bg-foreground group-hover:text-primary-foreground rounded-2xl flex items-center justify-center mx-auto mb-4 text-foreground transition-colors">
                  {file ? <FileText className="w-7 h-7" /> : <UploadIcon className="w-7 h-7" />}
                </div>

                <h2 className="text-lg sm:text-xl font-display font-bold text-foreground mb-1">
                  {file
                    ? file.name
                    : isDragging
                    ? 'Drop your resume here now'
                    : 'Click to browse or drag & drop'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                  {file
                    ? `${(file.size / 1024 / 1024).toFixed(2)} MB • Ready for AI extraction`
                    : 'Supports PDF and Word DOCX (up to 10MB)'}
                </p>

                {file && (
                  <div className="mt-4 inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>File loaded & verified</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setFile(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-border hover:border-border-strong text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Sample Personas */}
              {!file && (
                <div className="mt-5 w-full p-4 sm:p-5 rounded-2xl bg-surface-subtle border border-border text-left">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                      Or test 1-click with sample profiles
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleTryPersona('engineer')}
                      className="p-3 bg-surface hover:bg-foreground hover:text-primary-foreground rounded-xl border border-border text-left text-xs font-semibold text-foreground transition-colors group flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-blue-600 group-hover:text-blue-400" />
                        <span>Senior Engineer</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTryPersona('designer')}
                      className="p-3 bg-surface hover:bg-foreground hover:text-primary-foreground rounded-xl border border-border text-left text-xs font-semibold text-foreground transition-colors group flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Palette className="w-4 h-4 text-violet-600 group-hover:text-violet-400" />
                        <span>Product Designer</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTryPersona('ai')}
                      className="p-3 bg-surface hover:bg-foreground hover:text-primary-foreground rounded-xl border border-border text-left text-xs font-semibold text-foreground transition-colors group flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-emerald-600 group-hover:text-emerald-400" />
                        <span>AI & ML Researcher</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              )}

              {/* Theme Chooser — Symmetric 4-Column Grid for 8 Themes */}
              <div className="w-full mt-8 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-display font-bold text-foreground">
                      Select Starting Theme
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      You can switch or customize anytime in the studio
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    {templates.length} Themes Available
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {templates.map((t) => {
                    const palette = getTemplatePalette(t.id)
                    const selected = selectedTemplateId === t.id
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(t.id)}
                        aria-pressed={selected}
                        className={`text-left cursor-pointer rounded-2xl border-2 transition-colors overflow-hidden flex flex-col bg-surface group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          selected
                            ? 'border-foreground shadow-md'
                            : 'border-border hover:border-border-strong'
                        }`}
                      >
                        <div className="w-full bg-surface-subtle p-2.5 flex items-center justify-center h-[128px] relative overflow-hidden">
                          {t.thumbnail ? (
                            <img
                              src={t.thumbnail}
                              alt={t.name}
                              className="w-full h-full object-cover rounded-xl border border-border group-hover:scale-[1.03] transition-transform duration-200"
                            />
                          ) : (
                            <div className="w-full h-full border border-dashed border-border-strong rounded-xl flex items-center justify-center text-muted-foreground text-xs font-semibold">
                              Live Theme
                            </div>
                          )}
                          {selected && (
                            <div className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-foreground text-primary-foreground flex items-center justify-center shadow-sm">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div className="p-3 border-t border-border bg-surface flex items-center justify-between gap-2 w-full">
                          <div className="min-w-0">
                            <div className="font-semibold text-xs sm:text-sm text-foreground truncate">
                              {t.name}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {palette.styleLabel}
                            </div>
                          </div>
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: palette.accent }}
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                className="mt-8 w-full bg-foreground hover:bg-neutral-800 text-primary-foreground py-3.5 rounded-full font-semibold text-sm sm:text-base shadow-sm transition-colors disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed flex items-center justify-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                disabled={!file}
                onClick={processUpload}
              >
                <Wand2 className="w-4 h-4" />
                <span>Generate Portfolio</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ) : (
            /* Multi-step AI Extraction Progress View */
            <div className="py-10 flex flex-col items-center max-w-md mx-auto text-center">
              <div className="w-14 h-14 rounded-2xl bg-foreground text-primary-foreground flex items-center justify-center mb-5 shadow-md">
                <Sparkles className="w-7 h-7 text-blue-400" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground mb-1.5">
                Building Your Portfolio
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                Extracting and organizing your experience into interactive components
              </p>

              {/* Progress Bar */}
              <div className="w-full bg-surface-subtle h-2.5 rounded-full overflow-hidden mb-7 border border-border">
                <div
                  className="bg-foreground h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Dynamic Steps Checklist */}
              <div className="w-full space-y-3 bg-surface-subtle p-6 rounded-2xl border border-border text-left h-64 overflow-hidden relative">
                <div
                  className="transition-transform duration-500 ease-out flex flex-col gap-4"
                  style={{ transform: `translateY(-${Math.max(0, loadingMessageIndex - 2) * 44}px)` }}
                >
                  {LOADING_MESSAGES.map((msg, idx) => (
                    <StatusStep
                      key={idx}
                      label={msg}
                      isActive={loadingMessageIndex === idx}
                      isDone={loadingMessageIndex > idx || state === 'done'}
                    />
                  ))}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-surface-subtle to-transparent pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatusStep({ label, isActive, isDone }: { label: string; isActive: boolean; isDone: boolean }) {
  return (
    <div className={`flex items-center gap-3.5 transition-opacity ${isActive || isDone ? 'opacity-100' : 'opacity-45'}`}>
      <div className="w-6 h-6 shrink-0 flex items-center justify-center">
        {isDone ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        ) : isActive ? (
          <Loader2 className="w-5 h-5 text-foreground animate-spin" />
        ) : (
          <div className="w-2.5 h-2.5 rounded-full bg-border-strong" />
        )}
      </div>
      <span
        className={`text-sm ${
          isActive ? 'text-foreground font-bold' : isDone ? 'text-foreground font-medium' : 'text-muted-foreground'
        }`}
      >
        {label}
      </span>
    </div>
  )
}
