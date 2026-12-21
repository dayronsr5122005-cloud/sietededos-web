type P = { className?: string }
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const ArrowUpRight = ({ className = 'size-4' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)
export const ArrowLeft = ({ className = 'size-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)
export const ArrowRight = ({ className = 'size-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const ArrowDown = ({ className = 'size-6' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.6}>
    <path d="M12 4v16M6 14l6 6 6-6" />
  </svg>
)
export const Plus = ({ className = 'size-6' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const Camera = ({ className = 'size-8' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}>
    <rect x="3" y="10" width="18" height="14" rx="3" />
    <path d="m21 15 7-4v12l-7-4" />
    <circle cx="8" cy="7" r="3" />
    <circle cx="15" cy="7" r="3" />
  </svg>
)
export const Layers = ({ className = 'size-8' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}>
    <path d="m16 5 12 6-12 6-12-6 12-6Z" />
    <path d="m4 17 12 6 12-6" />
  </svg>
)
export const People = ({ className = 'size-8' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}>
    <circle cx="16" cy="10" r="4" />
    <circle cx="7" cy="13" r="3" />
    <circle cx="25" cy="13" r="3" />
    <path d="M9 26c0-4 3-7 7-7s7 3 7 7M2 25c0-3 2-5 5-5M30 25c0-3-2-5-5-5" />
  </svg>
)
export const Hands = ({ className = 'size-8' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}>
    <path d="M3 12h4l5-3 5 2 4-2 8 3M3 12v8h3l7 6c1 1 3 1 4-1l6-5 3-1v-7" />
    <path d="m12 9 6 6c1 1 0 3-2 2l-3-2" />
  </svg>
)
export const Menu = ({ className = 'size-7' }: P) => (
  <svg viewBox="0 0 28 28" className={className} {...base} strokeWidth={2.2}>
    <path d="M4 9h20M4 15h20M4 21h20" />
  </svg>
)
export const Close = ({ className = 'size-7' }: P) => (
  <svg viewBox="0 0 28 28" className={className} {...base} strokeWidth={2.2}>
    <path d="m7 7 14 14M21 7 7 21" />
  </svg>
)
