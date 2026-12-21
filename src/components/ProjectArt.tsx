import type { Project } from '../data/projects'

/** Ilustraciones abstractas (SVG) para cada proyecto. Sin fotografías. */
export function ProjectArt({ art, className = '' }: { art: Project['art']; className?: string }) {
  const s = { fill: 'none', stroke: '#101010', strokeWidth: 2.5 }
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {art === 'lens' && (
        <g>
          {[86, 66, 46, 26].map((r, i) => (
            <circle key={r} cx="100" cy="100" r={r} {...s} strokeDasharray={i % 2 ? '6 8' : undefined} />
          ))}
          <circle cx="100" cy="100" r="10" fill="#101010" />
          <path d="M14 100h30M156 100h30" {...s} />
        </g>
      )}
      {art === 'layers' && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M24 ${54 + i * 26} q38 -22 76 0 t76 0`} {...s} />
          ))}
          <circle cx="152" cy="40" r="14" fill="#101010" />
        </g>
      )}
      {art === 'grid' && (
        <g>
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const x = 30 + c * 50
              const y = 30 + r * 50
              const k = (r * 3 + c) % 4
              return k === 0 ? (
                <circle key={`${r}${c}`} cx={x + 20} cy={y + 20} r="18" {...s} />
              ) : k === 1 ? (
                <rect key={`${r}${c}`} x={x + 2} y={y + 2} width="36" height="36" {...s} />
              ) : k === 2 ? (
                <path key={`${r}${c}`} d={`M${x + 20} ${y + 2} ${x + 38} ${y + 38}H${x + 2}Z`} {...s} />
              ) : (
                <rect key={`${r}${c}`} x={x + 2} y={y + 2} width="36" height="36" fill="#101010" />
              )
            }),
          )}
        </g>
      )}
      {art === 'archive' && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={30 + i * 12} y={40 + i * 14} width="110" height="90" rx="8" {...s} fill={i === 3 ? '#101010' : 'none'} />
          ))}
          <path d="M86 112h40M86 124h28" stroke="#fff" strokeWidth="3" />
        </g>
      )}
    </svg>
  )
}
