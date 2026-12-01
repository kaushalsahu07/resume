import { Link } from 'react-router-dom'

interface BrandMarkProps {
  to?: string
  size?: 'sm' | 'md'
  showWordmark?: boolean
  inverted?: boolean
}

/**
 * Shared PortfoliAI geometric studio mark and wordmark.
 */
export function BrandMark({
  to = '/',
  size = 'md',
  showWordmark = true,
  inverted = false,
}: BrandMarkProps) {
  const boxSize = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl'
  const textSize = size === 'sm' ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'

  const content = (
    <>
      <span
        className={`${boxSize} ${
          inverted ? 'bg-white text-[#111110]' : 'bg-[#111110] text-white'
        } flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M9 15V9h3.5a2 2 0 0 1 0 4H9" />
          <circle cx="16.5" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`font-display font-extrabold ${textSize} tracking-tight ${
            inverted ? 'text-white' : 'text-[#111110]'
          }`}
        >
          Portfoli<span className={inverted ? 'text-blue-400' : 'text-blue-600'}>AI</span>
        </span>
      )}
    </>
  )

  if (!to) {
    return <span className="inline-flex items-center gap-2.5 select-none">{content}</span>
  }

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 group shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
    >
      {content}
    </Link>
  )
}
