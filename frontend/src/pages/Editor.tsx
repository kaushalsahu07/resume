import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Send,
  Eye,
  Edit3,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Bot,
  Sparkles,
  Check,
  ExternalLink,
  Monitor,
  Smartphone,
  ChevronDown,
  ChevronUp,
  Wand2,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Upload,
  User,
  Palette,
  Briefcase,
  Camera,
} from 'lucide-react'
import type { Portfolio } from '../types/portfolio'
import { apiClient } from '../lib/apiClient'
import { getPortfolioPublicUrl, getProfilePicUrl } from '../lib/portfolioUrl'
import { templates } from '../components/templates'
import { notifyAvatarUpdated } from '../components/common/ProfileAvatar'
import { getTemplatePalette } from '../lib/templateMeta'

export default function Editor() {
  const { portfolioId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const initialStatePortfolio = (location.state as { portfolio?: Portfolio } | null)?.portfolio
  const [portfolio, setPortfolio] = useState<Portfolio | null>(() => initialStatePortfolio || null)
  const hasInitialPortfolioRef = useRef(Boolean(initialStatePortfolio))
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')

  // Chat & Editor State
  const [editorMode, setEditorMode] = useState<'chat' | 'manual'>('chat')
  const [chatInput, setChatInput] = useState('')
  const [profilePicKey, setProfilePicKey] = useState(Date.now())
  const [profilePicFailed, setProfilePicFailed] = useState(false)
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null)
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; content: string }[]>([])
  const [remainingRequests, setRemainingRequests] = useState(1000)
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('mobile')
  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Slug availability checking
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')

  const slugSuggestion = useMemo(() => {
    if (!portfolio?.slug) return ''
    const suffix = Math.floor(Math.random() * 900) + 100
    return `${portfolio.slug}-${suffix}`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolio?.slug])

  // Desktop Preview Scaling
  const desktopContainerRef = useRef<HTMLDivElement>(null)
  const [desktopScale, setDesktopScale] = useState(1)

  useEffect(() => {
    if (viewport !== 'desktop' || !desktopContainerRef.current) return
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width
        if (width < 1080) {
          setDesktopScale(width / 1080)
        } else {
          setDesktopScale(1)
        }
      }
    })
    obs.observe(desktopContainerRef.current)
    return () => obs.disconnect()
  }, [viewport, activeTab])

  // Sync portfolio state to active iframe
  useEffect(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'UPDATE_PORTFOLIO', portfolio }, '*')
    }
  }, [portfolio, viewport])

  // Initial iframe sync listener
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'PREVIEW_READY' && iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage({ type: 'UPDATE_PORTFOLIO', portfolio }, '*')
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [portfolio])

  const [newSkillInput, setNewSkillInput] = useState('')

  // Accordion open states
  const [openSections, setOpenSections] = useState({
    theme: true,
    header: true,
    experience: true,
    projects: true,
    education: true,
    skills: true,
    links: true,
  })

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  useEffect(() => {
    if (portfolioId) {
      apiClient
        .request<Portfolio>(`/portfolios/${portfolioId}`)
        .then((data) => {
          setPortfolio(data)
          window.history.replaceState({}, document.title)
        })
        .catch((err) => {
          console.error('Failed to load portfolio:', err)
          if (!hasInitialPortfolioRef.current) {
            alert('Failed to load portfolio. It may have been deleted or does not exist.')
            navigate('/dashboard')
          }
        })
    }
  }, [portfolioId, navigate])

  // Debounced auto-save for full portfolio
  useEffect(() => {
    if (!portfolio || !portfolioId) return
    const timer = setTimeout(() => {
      apiClient
        .request(`/portfolios/${portfolioId}/sync`, {
          method: 'PUT',
          body: JSON.stringify(portfolio),
        })
        .catch((err) => console.error('Auto-save failed', err))
    }, 1500)
    return () => clearTimeout(timer)
  }, [portfolio, portfolioId])

  // Debounced slug availability check (500ms debounce)
  useEffect(() => {
    if (!portfolio?.slug || !portfolioId || portfolio.slug.length < 2) {
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setSlugStatus('checking')
      try {
        const res = await apiClient.request<{ available: boolean }>(
          `/portfolios/check-slug?slug=${encodeURIComponent(portfolio.slug)}&exclude_portfolio_id=${portfolioId}`,
          { signal: controller.signal }
        )
        setSlugStatus(res.available ? 'available' : 'taken')
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setSlugStatus('idle')
        }
      }
    }, 500)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [portfolio?.slug, portfolioId])

  if (!portfolio) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-background text-foreground font-medium">
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-surface border border-border shadow-xs text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading Studio Editor...</span>
        </div>
      </div>
    )
  }

  const handleUpdate = (updates: Partial<Portfolio>) => {
    if ('slug' in updates) {
      const nextSlug = updates.slug || ''
      if (nextSlug.length < 2) setSlugStatus('idle')
    }
    setPortfolio((prev) => (prev ? { ...prev, ...updates } : prev))
  }

  const moveItem = (
    arrayName: 'experience' | 'projects' | 'education',
    index: number,
    direction: 'up' | 'down'
  ) => {
    const newArray = [...portfolio[arrayName]]
    if (direction === 'up' && index > 0) {
      ;[newArray[index - 1], newArray[index]] = [newArray[index], newArray[index - 1]]
    } else if (direction === 'down' && index < newArray.length - 1) {
      ;[newArray[index + 1], newArray[index]] = [newArray[index], newArray[index + 1]]
    }
    handleUpdate({ [arrayName]: newArray })
  }

  const deleteItem = (
    arrayName: 'experience' | 'projects' | 'education' | 'links',
    index: number
  ) => {
    const newArray = portfolio[arrayName].filter((_, i) => i !== index)
    handleUpdate({ [arrayName]: newArray })
  }

  const addLink = (label = 'New Link', url = 'https://') => {
    const newLink = {
      id: 'link-' + Date.now(),
      label,
      url,
    }
    handleUpdate({ links: [...(portfolio.links || []), newLink] })
  }

  const addExperience = () => {
    const newExp = {
      id: 'exp-' + Date.now(),
      company: 'Company Name',
      role: 'Role Title',
      startDate: '2023',
      endDate: 'Present',
      description: 'Describe your key contributions, achievements, and technical impact.',
      order: portfolio.experience.length,
    }
    handleUpdate({ experience: [...portfolio.experience, newExp] })
  }

  const addProject = () => {
    const newProj = {
      id: 'proj-' + Date.now(),
      title: 'New Project Title',
      description: 'Brief overview of the project and key challenges solved.',
      techStack: ['React', 'TypeScript'],
      link: 'https://github.com',
      order: portfolio.projects.length,
    }
    handleUpdate({ projects: [...portfolio.projects, newProj] })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2MB')
      return
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
      alert(
        'Cloudinary configuration missing. Please add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to your .env file.'
      )
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', uploadPreset)

      setUploadStatusMsg('Uploading project thumbnail...')

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      })

      setUploadStatusMsg(null)

      if (!res.ok) throw new Error('Upload failed')

      const data = await res.json()
      const newProj = [...portfolio.projects]
      newProj[idx] = { ...newProj[idx], imageUrl: data.secure_url }
      handleUpdate({ projects: newProj })

      try {
        await apiClient.request(`/portfolios/${portfolioId}/sync`, {
          method: 'PUT',
          body: JSON.stringify({ ...portfolio, projects: newProj }),
        })
      } catch (err) {
        console.error('Immediate save failed after image upload', err)
      }
    } catch (error) {
      setUploadStatusMsg(null)
      console.error(error)
      alert('Failed to upload image. Check your Cloudinary configuration.')
    }
  }

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      alert('Profile picture must be less than 5MB')
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      setUploadStatusMsg('Compressing & uploading profile photo...')

      await apiClient.request(`/portfolios/${portfolioId}/profile-picture`, {
        method: 'POST',
        body: formData,
      })

      setUploadStatusMsg(null)
      setProfilePicFailed(false)
      setProfilePicKey(Date.now())
      if (portfolioId) notifyAvatarUpdated(portfolioId)
    } catch (error: any) {
      setUploadStatusMsg(null)
      console.error(error)
      alert(error.message || 'Failed to upload profile picture.')
    }
  }

  const addEducation = () => {
    const newEdu = {
      id: 'edu-' + Date.now(),
      institution: 'University / Institute',
      degree: 'B.S. in Computer Science',
      startDate: '2019',
      endDate: '2023',
      order: portfolio.education.length,
    }
    handleUpdate({ education: [...portfolio.education, newEdu] })
  }

  const addSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return
    if (!newSkillInput.trim()) return
    const newSkill = {
      id: 'skill-' + Date.now(),
      name: newSkillInput.trim(),
    }
    handleUpdate({ skills: [...portfolio.skills, newSkill] })
    setNewSkillInput('')
  }

  const removeSkill = (skillId: string) => {
    handleUpdate({ skills: portfolio.skills.filter((s) => s.id !== skillId) })
  }

  const handlePublish = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (!portfolio?.slug) {
      alert('Please enter a custom URL slug before publishing.')
      return
    }
    if (slugStatus === 'taken') {
      alert('This domain slug is already taken. Please choose a different one.')
      return
    }
    try {
      await apiClient.request(`/portfolios/${portfolioId}/sync`, {
        method: 'PUT',
        body: JSON.stringify(portfolio),
      })

      await apiClient.request(`/portfolios/${portfolioId}/publish`, { method: 'POST' })
      handleUpdate({ isPublished: true })

      const publicUrl = getPortfolioPublicUrl(portfolio.slug)
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(publicUrl)
        } else {
          const textArea = document.createElement('textarea')
          textArea.value = publicUrl
          document.body.appendChild(textArea)
          textArea.select()
          document.execCommand('copy')
          document.body.removeChild(textArea)
        }
      } catch (err) {
        console.error('Clipboard write failed', err)
      }

      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch (err: any) {
      console.error('Publish error:', err)
      alert(err.message || 'Failed to publish')
    }
  }

  const sendChatMessage = async (msg: string) => {
    if (!msg.trim() || remainingRequests <= 0 || isChatLoading) return

    setChatInput('')
    setChatHistory((prev) => [...prev, { role: 'user', content: msg }])
    setIsChatLoading(true)

    try {
      const res = await apiClient.request<{
        reply: string
        updatedPortfolio: Portfolio
        remainingRequests: number
        provider: string
      }>(`/portfolios/${portfolioId}/chat`, {
        method: 'POST',
        body: JSON.stringify({ message: msg, currentPortfolio: portfolio }),
      })

      setChatHistory((prev) => [...prev, { role: 'ai', content: res.reply }])
      setPortfolio(res.updatedPortfolio as Portfolio)
      setRemainingRequests(res.remainingRequests)
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: 'ai', content: 'Sorry, I encountered an issue updating your portfolio. Please try again.' },
      ])
    } finally {
      setIsChatLoading(false)
    }
  }

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendChatMessage(chatInput)
  }

  const promptSuggestions = [
    { icon: Wand2, text: 'Rewrite summary to sound more impactful' },
    { icon: Palette, text: 'Switch to Dark Grid theme' },
    { icon: Palette, text: 'Switch to Fresh Minimal theme' },
    { icon: Briefcase, text: 'Polish experience bullet points with metrics' },
  ]

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row bg-background relative overflow-hidden">
      {/* Upload Toast */}
      {uploadStatusMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-foreground text-primary-foreground px-4 py-2.5 rounded-full shadow-lg text-xs font-semibold flex items-center gap-2"
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>{uploadStatusMsg}</span>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="md:hidden flex border-b border-border bg-surface shrink-0">
        <button
          type="button"
          className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'edit'
              ? 'border-b-2 border-foreground text-foreground bg-surface-subtle/60'
              : 'text-muted-foreground'
          }`}
          onClick={() => setActiveTab('edit')}
        >
          <Edit3 className="w-4 h-4" /> Edit & AI Chat
        </button>
        <button
          type="button"
          className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'preview'
              ? 'border-b-2 border-foreground text-foreground bg-surface-subtle/60'
              : 'text-muted-foreground'
          }`}
          onClick={() => setActiveTab('preview')}
        >
          <Eye className="w-4 h-4" /> Live Preview
        </button>
      </div>

      {/* Left Sidebar: Editor / AI Copilot */}
      <div
        className={`flex-1 flex flex-col bg-surface border-r border-border overflow-hidden ${
          activeTab === 'preview' ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Editor Top Navigation */}
        <div className="px-2.5 sm:px-3.5 h-13 border-b border-border flex justify-between items-center bg-surface shrink-0 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5 rounded-lg hover:bg-surface-subtle shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden xl:inline">Dashboard</span>
          </button>

          {/* Mode Switcher */}
          <div className="flex bg-surface-subtle p-1 rounded-full border border-border shrink-0">
            <button
              type="button"
              onClick={() => setEditorMode('chat')}
              className={`px-2.5 lg:px-3.5 py-1 text-xs font-semibold rounded-full transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                editorMode === 'chat'
                  ? 'bg-foreground text-primary-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Bot className="w-3.5 h-3.5 shrink-0" />
              <span>AI Copilot</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('manual')}
              className={`px-2.5 lg:px-3.5 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                editorMode === 'manual'
                  ? 'bg-foreground text-primary-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Manual Form
            </button>
          </div>

          <div
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200 shrink-0 whitespace-nowrap"
            title="Changes are auto-saved"
            aria-label="Changes are auto-saved"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Auto-saved</span>
            <span className="hidden lg:inline xl:hidden">Saved</span>
          </div>
        </div>

        {/* AI Chat Mode */}
        {editorMode === 'chat' ? (
          <div className="flex-1 flex flex-col bg-background/50 overflow-hidden">
            {/* AI Assistant Banner */}
            <div className="px-4 py-2.5 border-b border-border bg-surface flex justify-between items-center shrink-0 gap-2">
              <span className="text-xs font-semibold text-foreground inline-flex items-center gap-1.5 shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> AI Editor
              </span>
              <span className="font-mono text-[11px] px-2.5 py-0.5 bg-surface-subtle text-muted-foreground rounded-full font-semibold border border-border shrink-0">
                {remainingRequests} left
              </span>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {chatHistory.length === 0 && (
                <div className="flex flex-col items-center justify-center min-h-full text-center p-4 sm:p-6 space-y-4">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-foreground text-primary-foreground flex items-center justify-center shadow-sm">
                    <Wand2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-foreground text-base">
                      PortfoliAI Copilot
                    </h2>
                    <p className="text-xs text-muted-foreground max-w-xs mt-1 leading-relaxed">
                      Rewrite your summary, switch themes, format work experience, or add skills in real time.
                    </p>
                  </div>

                  {/* Suggestion Chips */}
                  <div className="w-full max-w-sm space-y-2 text-left">
                    <span className="font-mono text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                      Quick Suggestions
                    </span>
                    {promptSuggestions.map((item, i) => {
                      const Icon = item.icon
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => sendChatMessage(item.text)}
                          className="w-full text-left p-2.5 rounded-xl bg-surface hover:bg-surface-subtle border border-border hover:border-border-strong text-xs font-medium text-foreground transition-colors flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{item.text}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-foreground text-primary-foreground rounded-tr-sm'
                        : 'bg-surface border border-border rounded-tl-sm text-foreground shadow-2xs'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs bg-surface border border-border rounded-tl-sm flex items-center gap-2 text-muted-foreground font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-foreground" />
                    <span>Updating portfolio...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 sm:p-4 bg-surface border-t border-border shrink-0">
              <form onSubmit={handleChatSubmit} className="flex gap-2">
                <input
                  type="text"
                  aria-label="Ask AI Copilot to edit your portfolio"
                  placeholder={
                    remainingRequests > 0 ? 'E.g. Make headline punchier or switch theme...' : 'Limit reached'
                  }
                  className="studio-input flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={remainingRequests <= 0 || isChatLoading}
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={!chatInput.trim() || remainingRequests <= 0 || isChatLoading}
                  className="bg-foreground hover:bg-neutral-800 text-primary-foreground p-2.5 sm:px-4 rounded-xl disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Manual Edit Mode */
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-background/40">
            {/* Theme Selector Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <button
                type="button"
                aria-expanded={openSections.theme}
                onClick={() => toggleSection('theme')}
                className="w-full flex justify-between items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
              >
                <h2 className="font-display font-bold text-sm text-foreground">Portfolio Theme</h2>
                {openSections.theme ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
              {openSections.theme && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {templates.map((t) => {
                    const palette = getTemplatePalette(t.id)
                    const active = portfolio.templateId === t.id
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleUpdate({ templateId: t.id as any })}
                        className={`p-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          active
                            ? 'border-foreground bg-surface-subtle text-foreground ring-1 ring-foreground'
                            : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground'
                        }`}
                      >
                        <span className="text-xs font-semibold truncate">{t.name}</span>
                        <span
                          className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: palette.accent }}
                          aria-hidden="true"
                        />
                      </button>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Profile Info Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <button
                type="button"
                aria-expanded={openSections.header}
                onClick={() => toggleSection('header')}
                className="w-full flex justify-between items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
              >
                <h2 className="font-display font-bold text-sm text-foreground">Profile & Summary</h2>
                {openSections.header ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
              {openSections.header && (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative group shrink-0">
                      <div className="w-16 h-16 rounded-full bg-surface-subtle border border-border-strong overflow-hidden flex items-center justify-center relative">
                        <User className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
                        {portfolio?.id && !profilePicFailed && (
                          <img
                            src={`${getProfilePicUrl(portfolio.id)}?t=${profilePicKey}`}
                            alt="Profile"
                            className="w-full h-full object-cover absolute inset-0"
                            onError={() => setProfilePicFailed(true)}
                            onLoad={() => setProfilePicFailed(false)}
                          />
                        )}
                      </div>
                      <label className="absolute inset-0 bg-neutral-950/65 text-white opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity rounded-full flex flex-col items-center justify-center cursor-pointer text-[10px] font-semibold">
                        <Upload className="w-3.5 h-3.5 mb-0.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleProfilePicUpload}
                        />
                      </label>
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-surface border border-border-strong flex items-center justify-center text-foreground shadow-2xs pointer-events-none"
                        aria-hidden="true"
                      >
                        <Camera className="w-3 h-3" />
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <label htmlFor="editor-headline" className="block text-xs font-semibold text-muted-foreground mb-1">
                        Full Name / Headline
                      </label>
                      <input
                        id="editor-headline"
                        type="text"
                        className="studio-input w-full px-3 py-2 rounded-lg text-xs sm:text-sm"
                        value={portfolio.headline || ''}
                        onChange={(e) => handleUpdate({ headline: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="editor-summary" className="block text-xs font-semibold text-muted-foreground mb-1">
                      Professional Summary
                    </label>
                    <textarea
                      id="editor-summary"
                      className="studio-input w-full px-3 py-2 rounded-lg text-xs sm:text-sm h-24 leading-relaxed"
                      value={portfolio.summary || ''}
                      onChange={(e) => handleUpdate({ summary: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Experience Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <div className="flex justify-between items-center gap-2">
                <button
                  type="button"
                  aria-expanded={openSections.experience}
                  onClick={() => toggleSection('experience')}
                  className="flex items-center gap-2 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
                >
                  <h2 className="font-display font-bold text-sm text-foreground">
                    Work Experience ({portfolio.experience?.length || 0})
                  </h2>
                  {openSections.experience ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={addExperience}
                  className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {openSections.experience && (
                <div className="mt-4 space-y-3">
                  {portfolio.experience?.map((exp, idx) => (
                    <div key={exp.id} className="bg-surface-subtle/50 border border-border rounded-xl p-3.5 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          Position #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move position ${idx + 1} up`}
                            onClick={() => moveItem('experience', idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 hover:bg-surface rounded text-muted-foreground hover:text-foreground disabled:opacity-25"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move position ${idx + 1} down`}
                            onClick={() => moveItem('experience', idx, 'down')}
                            disabled={idx === portfolio.experience.length - 1}
                            className="p-1 hover:bg-surface rounded text-muted-foreground hover:text-foreground disabled:opacity-25"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete position ${idx + 1}`}
                            onClick={() => deleteItem('experience', idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Company"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                        value={exp.company}
                        onChange={(e) => {
                          const newExp = [...portfolio.experience]
                          newExp[idx] = { ...newExp[idx], company: e.target.value }
                          handleUpdate({ experience: newExp })
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Role"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                        value={exp.role}
                        onChange={(e) => {
                          const newExp = [...portfolio.experience]
                          newExp[idx] = { ...newExp[idx], role: e.target.value }
                          handleUpdate({ experience: newExp })
                        }}
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Start Date"
                          className="studio-input w-1/2 px-2.5 py-1.5 text-xs rounded-lg"
                          value={exp.startDate || ''}
                          onChange={(e) => {
                            const newExp = [...portfolio.experience]
                            newExp[idx] = { ...newExp[idx], startDate: e.target.value }
                            handleUpdate({ experience: newExp })
                          }}
                        />
                        <input
                          type="text"
                          placeholder="End Date (or Present)"
                          className="studio-input w-1/2 px-2.5 py-1.5 text-xs rounded-lg"
                          value={exp.endDate || ''}
                          onChange={(e) => {
                            const newExp = [...portfolio.experience]
                            newExp[idx] = { ...newExp[idx], endDate: e.target.value }
                            handleUpdate({ experience: newExp })
                          }}
                        />
                      </div>
                      <textarea
                        placeholder="Description / Key Achievements"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg h-16 leading-relaxed"
                        value={exp.description || ''}
                        onChange={(e) => {
                          const newExp = [...portfolio.experience]
                          newExp[idx] = { ...newExp[idx], description: e.target.value }
                          handleUpdate({ experience: newExp })
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Projects Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <div className="flex justify-between items-center gap-2">
                <button
                  type="button"
                  aria-expanded={openSections.projects}
                  onClick={() => toggleSection('projects')}
                  className="flex items-center gap-2 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
                >
                  <h2 className="font-display font-bold text-sm text-foreground">
                    Projects ({portfolio.projects?.length || 0})
                  </h2>
                  {openSections.projects ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={addProject}
                  className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {openSections.projects && (
                <div className="mt-4 space-y-3">
                  {portfolio.projects?.map((proj, idx) => (
                    <div key={proj.id} className="bg-surface-subtle/50 border border-border rounded-xl p-3.5 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          Project #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move project ${idx + 1} up`}
                            onClick={() => moveItem('projects', idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 hover:bg-surface rounded text-muted-foreground hover:text-foreground disabled:opacity-25"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move project ${idx + 1} down`}
                            onClick={() => moveItem('projects', idx, 'down')}
                            disabled={idx === portfolio.projects.length - 1}
                            className="p-1 hover:bg-surface rounded text-muted-foreground hover:text-foreground disabled:opacity-25"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete project ${idx + 1}`}
                            onClick={() => deleteItem('projects', idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Project Title"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg font-semibold"
                        value={proj.title}
                        onChange={(e) => {
                          const newProj = [...portfolio.projects]
                          newProj[idx] = { ...newProj[idx], title: e.target.value }
                          handleUpdate({ projects: newProj })
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Project Link (e.g. https://github.com/your/repo)"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                        value={proj.link || ''}
                        onChange={(e) => {
                          const newProj = [...portfolio.projects]
                          newProj[idx] = { ...newProj[idx], link: e.target.value }
                          handleUpdate({ projects: newProj })
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Tech stack (comma-separated, e.g. React, TypeScript)"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                        value={(proj.techStack || []).join(', ')}
                        onChange={(e) => {
                          const newProj = [...portfolio.projects]
                          newProj[idx] = {
                            ...newProj[idx],
                            techStack: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }
                          handleUpdate({ projects: newProj })
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <label className="flex-1 px-2.5 py-1.5 text-xs border border-border-strong rounded-lg bg-surface hover:bg-surface-subtle cursor-pointer text-foreground font-medium flex justify-center items-center gap-2 transition-colors">
                          <Plus className="w-3.5 h-3.5" />
                          <span>{proj.imageUrl ? 'Change Thumbnail' : 'Upload Thumbnail (Max 2MB)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e, idx)}
                          />
                        </label>
                        {proj.imageUrl && (
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-border shrink-0">
                            <img src={proj.imageUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                      <textarea
                        placeholder="Project Description"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg h-16 leading-relaxed"
                        value={proj.description || ''}
                        onChange={(e) => {
                          const newProj = [...portfolio.projects]
                          newProj[idx] = { ...newProj[idx], description: e.target.value }
                          handleUpdate({ projects: newProj })
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Education Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <div className="flex justify-between items-center gap-2">
                <button
                  type="button"
                  aria-expanded={openSections.education}
                  onClick={() => toggleSection('education')}
                  className="flex items-center gap-2 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
                >
                  <h2 className="font-display font-bold text-sm text-foreground">
                    Education ({portfolio.education?.length || 0})
                  </h2>
                  {openSections.education ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={addEducation}
                  className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {openSections.education && (
                <div className="mt-4 space-y-3">
                  {portfolio.education?.map((edu, idx) => (
                    <div key={edu.id} className="bg-surface-subtle/50 border border-border rounded-xl p-3.5 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          Education #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move education ${idx + 1} up`}
                            onClick={() => moveItem('education', idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 hover:bg-surface rounded text-muted-foreground hover:text-foreground disabled:opacity-25"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move education ${idx + 1} down`}
                            onClick={() => moveItem('education', idx, 'down')}
                            disabled={idx === portfolio.education.length - 1}
                            className="p-1 hover:bg-surface rounded text-muted-foreground hover:text-foreground disabled:opacity-25"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete education ${idx + 1}`}
                            onClick={() => deleteItem('education', idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Institution / University"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                        value={edu.institution}
                        onChange={(e) => {
                          const newEdu = [...portfolio.education]
                          newEdu[idx] = { ...newEdu[idx], institution: e.target.value }
                          handleUpdate({ education: newEdu })
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Degree / Certificate"
                        className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                        value={edu.degree}
                        onChange={(e) => {
                          const newEdu = [...portfolio.education]
                          newEdu[idx] = { ...newEdu[idx], degree: e.target.value }
                          handleUpdate({ education: newEdu })
                        }}
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Start Year"
                          className="studio-input w-1/2 px-2.5 py-1.5 text-xs rounded-lg"
                          value={edu.startDate || ''}
                          onChange={(e) => {
                            const newEdu = [...portfolio.education]
                            newEdu[idx] = { ...newEdu[idx], startDate: e.target.value }
                            handleUpdate({ education: newEdu })
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Graduation Year"
                          className="studio-input w-1/2 px-2.5 py-1.5 text-xs rounded-lg"
                          value={edu.endDate || ''}
                          onChange={(e) => {
                            const newEdu = [...portfolio.education]
                            newEdu[idx] = { ...newEdu[idx], endDate: e.target.value }
                            handleUpdate({ education: newEdu })
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Skills Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <button
                type="button"
                aria-expanded={openSections.skills}
                onClick={() => toggleSection('skills')}
                className="w-full flex justify-between items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
              >
                <h2 className="font-display font-bold text-sm text-foreground">
                  Skills ({portfolio.skills?.length || 0})
                </h2>
                {openSections.skills ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>

              {openSections.skills && (
                <div className="mt-3 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a new skill (e.g. TypeScript, AWS)..."
                      className="studio-input flex-1 px-3 py-1.5 rounded-lg text-xs"
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      onKeyDown={addSkill}
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="px-3.5 py-1.5 bg-foreground hover:bg-neutral-800 text-primary-foreground rounded-lg text-xs font-semibold transition-colors"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {portfolio.skills?.map((skill) => (
                      <span
                        key={skill.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-subtle border border-border rounded-full text-xs font-medium text-foreground"
                      >
                        {skill.name}
                        <button
                          type="button"
                          aria-label={`Remove ${skill.name}`}
                          onClick={() => removeSkill(skill.id)}
                          className="text-muted-foreground hover:text-red-600 font-bold leading-none"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Contact & Links Section */}
            <section className="bg-surface border border-border rounded-2xl p-4">
              <button
                type="button"
                aria-expanded={openSections.links}
                onClick={() => toggleSection('links')}
                className="w-full flex justify-between items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
              >
                <h2 className="font-display font-bold text-sm text-foreground">
                  Contact & Links ({portfolio.links?.length || 0})
                </h2>
                {openSections.links ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>

              {openSections.links && (
                <div className="mt-3 space-y-3">
                  {/* Quick-Add Toolbar inside expanded panel */}
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    <button
                      type="button"
                      onClick={() => addLink('LinkedIn', 'https://linkedin.com/in/')}
                      className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> LinkedIn
                    </button>
                    <button
                      type="button"
                      onClick={() => addLink('GitHub', 'https://github.com/')}
                      className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> GitHub
                    </button>
                    <button
                      type="button"
                      onClick={() => addLink('X', 'https://x.com/')}
                      className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> X
                    </button>
                    <button
                      type="button"
                      onClick={() => addLink('Instagram', 'https://instagram.com/')}
                      className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Instagram
                    </button>
                    <button
                      type="button"
                      onClick={() => addLink()}
                      className="text-xs font-semibold text-foreground bg-surface-subtle border border-border hover:border-border-strong px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Custom
                    </button>
                  </div>

                  {/* Dedicated Email Field */}
                  <div className="bg-surface-subtle/50 border border-border rounded-xl p-3.5 space-y-1.5">
                    <label htmlFor="editor-contact-email" className="block text-xs font-semibold text-foreground">
                      Email Address
                    </label>
                    <input
                      id="editor-contact-email"
                      type="email"
                      placeholder="you@example.com"
                      className="studio-input w-full px-2.5 py-1.5 text-xs rounded-lg"
                      value={(() => {
                        const idx =
                          portfolio.links?.findIndex((l) => l.label.toLowerCase() === 'email') ?? -1
                        return idx >= 0 ? portfolio.links[idx].url.replace('mailto:', '') : ''
                      })()}
                      onChange={(e) => {
                        const newLinks = [...(portfolio.links || [])]
                        const val = e.target.value.trim()
                        const idx = newLinks.findIndex((l) => l.label.toLowerCase() === 'email')
                        if (!val) {
                          if (idx >= 0) newLinks.splice(idx, 1)
                        } else {
                          const url = `mailto:${val}`
                          if (idx >= 0) {
                            newLinks[idx] = { ...newLinks[idx], url }
                          } else {
                            newLinks.push({ id: 'link-' + Date.now(), label: 'Email', url })
                          }
                        }
                        handleUpdate({ links: newLinks })
                      }}
                    />
                  </div>

                  {/* Social & Other Links */}
                  {(portfolio.links || []).map((link, idx) => {
                    if (link.label.toLowerCase() === 'email') return null
                    return (
                      <div key={link.id} className="bg-surface-subtle/50 border border-border rounded-xl p-3.5 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">
                            Link #{idx + 1}
                          </span>
                          <button
                            type="button"
                            aria-label={`Delete link ${link.label || idx + 1}`}
                            onClick={() => deleteItem('links', idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="Label (e.g. LinkedIn)"
                            className="studio-input w-full sm:w-1/3 px-2.5 py-1.5 text-xs rounded-lg"
                            value={link.label}
                            onChange={(e) => {
                              const newLinks = [...(portfolio.links || [])]
                              newLinks[idx] = { ...newLinks[idx], label: e.target.value }
                              handleUpdate({ links: newLinks })
                            }}
                          />
                          <input
                            type="text"
                            placeholder="URL (https://...)"
                            className="studio-input w-full sm:w-2/3 px-2.5 py-1.5 text-xs rounded-lg"
                            value={link.url}
                            onChange={(e) => {
                              const newLinks = [...(portfolio.links || [])]
                              newLinks[idx] = { ...newLinks[idx], url: e.target.value }
                              handleUpdate({ links: newLinks })
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Right Pane: Live Preview */}
      <div
        className={`flex-1 md:flex-[1.4] flex flex-col bg-background min-w-0 ${
          activeTab === 'edit' ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Preview Top Toolbar */}
        <div className="shrink-0 z-30">
          <div className="px-3 xl:px-5 py-2 xl:py-0 xl:h-13 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 bg-surface border-b border-border">
            {/* Viewport switcher */}
            <div className="order-1 flex items-center gap-1 bg-surface-subtle p-1 rounded-full border border-border shrink-0">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`p-1.5 rounded-full transition-colors ${
                  viewport === 'desktop'
                    ? 'bg-foreground text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Desktop View"
                aria-label="Desktop View"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`p-1.5 rounded-full transition-colors ${
                  viewport === 'mobile'
                    ? 'bg-foreground text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Mobile View"
                aria-label="Mobile View"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Snug Custom Domain Slug Input */}
            <div
              className={`order-3 xl:order-2 w-full xl:w-auto flex items-center justify-center xl:justify-start border rounded-full px-3 py-1.5 xl:py-1 text-xs font-mono transition-colors min-w-0 ${
                slugStatus === 'taken'
                  ? 'bg-red-50 border-red-300 ring-2 ring-red-200/60'
                  : slugStatus === 'available'
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-surface-subtle border-border-strong'
              }`}
            >
              <span className="text-muted-foreground">https://</span>
              <input
                type="text"
                aria-label="Portfolio URL slug"
                style={{ width: `${Math.min(Math.max((portfolio.slug || '').length, 6), 20) + 0.5}ch` }}
                className="bg-transparent text-foreground font-semibold outline-none min-w-[54px] max-w-[160px] text-xs"
                value={portfolio.slug || ''}
                onChange={(e) =>
                  handleUpdate({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })
                }
                placeholder="yourname"
              />
              <span className="text-muted-foreground shrink-0">.portfolyo.works</span>
              {slugStatus === 'checking' && (
                <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin ml-1.5 shrink-0" />
              )}
              {slugStatus === 'taken' && (
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 ml-1.5 shrink-0" aria-label="Slug taken" />
              )}
              {slugStatus === 'available' && (
                <CheckCircle2
                  className="w-3.5 h-3.5 text-emerald-600 ml-1.5 shrink-0"
                  aria-label="Slug available"
                />
              )}
            </div>

            {/* Publish & Share button */}
            <div className="order-2 xl:order-3 flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handlePublish}
                disabled={slugStatus === 'taken'}
                className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  slugStatus === 'taken'
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : 'bg-foreground hover:bg-neutral-800 text-primary-foreground'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Send className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : portfolio.isPublished ? 'Update & Copy' : 'Publish Live'}</span>
              </button>
              {portfolio.isPublished && (
                <a
                  href={getPortfolioPublicUrl(portfolio.slug)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-full bg-surface border border-border-strong text-foreground hover:bg-surface-subtle transition-colors shrink-0"
                  title={`Open live portfolio (${getPortfolioPublicUrl(portfolio.slug)})`}
                  aria-label="Open live portfolio in new tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Domain taken warning banner */}
          {slugStatus === 'taken' && (
            <div
              className="mx-3 sm:mx-5 mt-2.5"
              style={{ animation: 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-red-950">
                    Domain unavailable
                  </p>
                  <p className="text-xs text-red-800 mt-0.5">
                    <span className="font-mono font-semibold">{portfolio.slug}.portfolyo.works</span> is already claimed.
                  </p>
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface border border-red-200 text-xs font-semibold text-foreground hover:bg-red-100/40 transition-colors"
                    onClick={() => handleUpdate({ slug: slugSuggestion })}
                  >
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    Try "{slugSuggestion}" instead
                  </button>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-[10px] font-bold text-red-700 uppercase tracking-wide shrink-0">
                  Taken
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Live Template Container */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 flex justify-center items-center">
          {viewport === 'mobile' ? (
            <div className="w-[390px] h-full max-h-[760px] max-w-full rounded-[40px] ring-4 ring-neutral-900/15 border-[6px] border-neutral-900 overflow-hidden bg-neutral-900 flex flex-col shadow-2xl">
              {/* Top Phone Bezel (above iframe so it never overlaps template navbar) */}
              <div className="h-7 bg-neutral-900 shrink-0 flex items-center justify-center">
                <div className="w-20 h-3 bg-black rounded-full border border-neutral-800 flex items-center justify-end px-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
                </div>
              </div>
              <div className="w-full flex-1 bg-white overflow-hidden rounded-b-[32px]">
                <iframe
                  ref={viewport === 'mobile' ? iframeRef : null}
                  src="/live-preview"
                  className="w-full h-full border-none"
                  title="Mobile Live Preview"
                />
              </div>
            </div>
          ) : (
            <div className="w-full max-w-5xl h-full min-h-[520px] rounded-2xl shadow-xl border border-border-strong bg-surface flex flex-col overflow-hidden">
              {/* Browser Top Bar */}
              <div className="bg-surface-subtle border-b border-border px-4 py-2 flex items-center gap-2 shrink-0">
                <div className="flex gap-1.5" aria-hidden="true">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex-1 max-w-xs mx-auto bg-surface rounded-md px-2.5 py-0.5 text-[11px] text-foreground text-center font-mono border border-border truncate">
                  {portfolio.slug}.portfolyo.works
                </div>
              </div>
              {/* Desktop Render (Scaled Iframe) */}
              <div ref={desktopContainerRef} className="w-full flex-1 overflow-hidden relative bg-surface-subtle">
                <div
                  className="origin-top-left bg-white absolute top-0 left-0"
                  style={{
                    width: '1080px',
                    height: `${100 / desktopScale}%`,
                    transform: `scale(${desktopScale})`,
                  }}
                >
                  <iframe
                    ref={viewport === 'desktop' ? iframeRef : null}
                    src="/live-preview"
                    className="w-full h-full border-none"
                    title="Desktop Live Preview"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
