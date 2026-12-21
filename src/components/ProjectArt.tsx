import { useId } from 'react'
import type { Project } from '../data/projects'

export type Pintadera = 'sol' | 'anillos' | 'triangulos' | 'espiral' | 'damero' | 'zigzag' | 'rombos' | 'flor'

/** Orden y nombres de las pintaderas (el panel usa los mismos). */
export const PINTADERAS: { value: Pintadera; title: string }[] = [
  { value: 'sol', title: 'Sol' },
  { value: 'anillos', title: 'Anillos' },
  { value: 'triangulos', title: 'Triángulos' },
  { value: 'espiral', title: 'Espiral' },
  { value: 'damero', title: 'Damero' },
  { value: 'zigzag', title: 'Zigzag' },
  { value: 'rombos', title: 'Rombos' },
  { value: 'flor', title: 'Flor' },
]

/** Valores antiguos del panel («Dibujo de la tarjeta») → pintadera equivalente */
export const OLD_ARTS: Record<string, Pintadera> = { lens: 'anillos', layers: 'zigzag', grid: 'damero', archive: 'rombos' }

const INK = '#101010'
const line = { fill: 'none', stroke: INK, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

type P = [number, number]
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
const tri = ([a, b, c]: P[]) => `M${a.join(' ')}L${b.join(' ')}L${c.join(' ')}Z`
/** Triángulos de las esquinas, subdivididos `depth` veces */
function corners(t: P[], depth: number): P[][] {
  if (depth === 0) return [t]
  const [a, b, c] = t
  const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a)
  return [[a, ab, ca], [ab, b, bc], [ca, bc, c]].flatMap((s) => corners(s as P[], depth - 1))
}

function spiral() {
  const turns = 3.25
  const pts: string[] = []
  for (let i = 0; i <= 260; i++) {
    const th = (i / 260) * turns * 2 * Math.PI
    const r = 6 + (th / (turns * 2 * Math.PI)) * 76
    pts.push(`${(100 + r * Math.cos(th)).toFixed(1)} ${(100 + r * Math.sin(th)).toFixed(1)}`)
  }
  return `M${pts.join('L')}`
}

/**
 * Pintaderas: sellos geométricos inspirados en las pintaderas canarias,
 * dibujados para la web con el negro de la paleta sobre el color de cada tarjeta.
 */
export function ProjectArt({ art, className = '' }: { art: Project['art']; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {art === 'sol' && (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2
            const w = Math.PI / 16
            const p = (r: number, t: number) => `${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`
            return <path key={i} d={`M${p(58, a - w)}L${p(88, a)}L${p(58, a + w)}Z`} fill={INK} />
          })}
          <circle cx="100" cy="100" r="50" {...line} />
          <circle cx="100" cy="100" r="31" {...line} strokeWidth="10" />
          <circle cx="100" cy="100" r="12" fill={INK} />
        </g>
      )}
      {art === 'anillos' && (
        <g>
          <circle cx="100" cy="100" r="84" {...line} />
          {Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2
            return <path key={i} d={`M${100 + 62 * Math.cos(a)} ${100 + 62 * Math.sin(a)}L${100 + 76 * Math.cos(a + 0.12)} ${100 + 76 * Math.sin(a + 0.12)}`} {...line} strokeWidth="5" />
          })}
          <circle cx="100" cy="100" r="54" {...line} />
          <circle cx="100" cy="100" r="34" {...line} strokeDasharray="0 13" strokeWidth="8" />
          <circle cx="100" cy="100" r="16" fill={INK} />
        </g>
      )}
      {art === 'triangulos' && (
        <g>
          <path d={tri([[100, 20], [182, 168], [18, 168]])} {...line} />
          {corners([[100, 34], [168, 158], [32, 158]], 2).map((t, i) => (
            <path key={i} d={tri(t)} fill={INK} />
          ))}
        </g>
      )}
      {art === 'espiral' && <path d={spiral()} {...line} strokeWidth="12" />}
      {art === 'damero' && (
        <g>
          <rect x="22" y="22" width="156" height="156" rx="6" {...line} />
          {Array.from({ length: 16 }, (_, k) => {
            const r = Math.floor(k / 4), c = k % 4
            const x = 34 + c * 33, y = 34 + r * 33, s = 33
            // Damero de triángulos: una casilla sí y otra no, medio rellena
            return (r + c) % 2 === 0 ? <path key={k} d={`M${x + 3} ${y + s - 3}L${x + s - 3} ${y + 3}L${x + s - 3} ${y + s - 3}Z`} fill={INK} /> : null
          })}
        </g>
      )}
      {art === 'zigzag' && (
        <g>
          <clipPath id={`zz${id}`}>
            <circle cx="100" cy="100" r="70" />
          </clipPath>
          <circle cx="100" cy="100" r="84" {...line} />
          <g clipPath={`url(#zz${id})`}>
            {[0, 1, 2, 3, 4].map((i) => {
              const y = 44 + i * 28
              const pts = Array.from({ length: 11 }, (_, j) => `${10 + j * 18} ${j % 2 ? y - 10 : y + 10}`)
              return <path key={i} d={`M${pts.join('L')}`} {...line} strokeWidth="8" />
            })}
          </g>
        </g>
      )}
      {art === 'rombos' && (
        <g>
          <path d="M100 14L186 100L100 186L14 100Z" {...line} />
          {[-1, 0, 1].flatMap((i) =>
            [-1, 0, 1].map((j) => {
              const cx = 100 + (i - j) * 26, cy = 100 + (i + j) * 26, h = 15
              const d = `M${cx} ${cy - h}L${cx + h} ${cy}L${cx} ${cy + h}L${cx - h} ${cy}Z`
              return (i + j) % 2 === 0 ? <path key={`${i}${j}`} d={d} fill={INK} /> : <path key={`${i}${j}`} d={d} {...line} strokeWidth="5" />
            }),
          )}
        </g>
      )}
      {art === 'flor' && (
        <g>
          <circle cx="100" cy="100" r="86" {...line} />
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 - Math.PI / 2
            return <circle key={i} cx={100 + 44 * Math.cos(a)} cy={100 + 44 * Math.sin(a)} r="20" {...line} />
          })}
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 - Math.PI / 4
            return <circle key={i} cx={100 + 52 * Math.cos(a)} cy={100 + 52 * Math.sin(a)} r="8" fill={INK} />
          })}
          <circle cx="100" cy="100" r="16" fill={INK} />
        </g>
      )}
    </svg>
  )
}
