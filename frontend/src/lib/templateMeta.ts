export interface TemplatePaletteMeta {
  bg: string
  accent: string
  border: string
  styleLabel: string
}

const TEMPLATE_META: Record<string, TemplatePaletteMeta> = {
  'alex-editorial': {
    bg: '#f7f4ef',
    accent: '#1c1917',
    border: '#d6d3cd',
    styleLabel: 'Editorial Serif',
  },
  'classic-professional': {
    bg: '#ffffff',
    accent: '#1e3a8a',
    border: '#cbd5e1',
    styleLabel: 'Executive Clean',
  },
  'cosmic-violet': {
    bg: '#0c071b',
    accent: '#8b5cf6',
    border: '#3b2466',
    styleLabel: 'Neon Gradient',
  },
  'dark-grid': {
    bg: '#050b09',
    accent: '#10b981',
    border: '#133a2c',
    styleLabel: 'Terminal Grid',
  },
  'devfolio': {
    bg: '#f8fafc',
    accent: '#2563eb',
    border: '#cbd5e1',
    styleLabel: 'Developer Hub',
  },
  'emerald-editorial': {
    bg: '#f4f7f5',
    accent: '#065f46',
    border: '#cbd5ce',
    styleLabel: 'Forest Editorial',
  },
  'fresh-minimal': {
    bg: '#ffffff',
    accent: '#18181b',
    border: '#e4e4e7',
    styleLabel: 'Swiss Minimal',
  },
  'mono-illustrate': {
    bg: '#fafafa',
    accent: '#09090b',
    border: '#18181b',
    styleLabel: 'Bold Monochrome',
  },
}

export function getTemplatePalette(id?: string): TemplatePaletteMeta {
  if (!id) return TEMPLATE_META['dark-grid']
  return (
    TEMPLATE_META[id.toLowerCase()] || {
      bg: '#f8fafc',
      accent: '#111110',
      border: '#cbd5e1',
      styleLabel: 'Designer Theme',
    }
  )
}
