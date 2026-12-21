import type { Project } from '../data/projects'

export type Pintadera = 'sol' | 'triangulos' | 'espiral' | 'damero' | 'yaz'

/** Orden y nombres de las pintaderas (el panel usa los mismos). */
export const PINTADERAS: { value: Pintadera; title: string }[] = [
  { value: 'sol', title: 'Sol' },
  { value: 'espiral', title: 'Espiral' },
  { value: 'triangulos', title: 'Triángulo' },
  { value: 'damero', title: 'Cuadrado' },
  { value: 'yaz', title: 'Yaz' },
]

/** Valores antiguos del panel (dibujos y pintaderas retiradas) → pintadera equivalente */
export const OLD_ARTS: Record<string, Pintadera> = {
  lens: 'sol', layers: 'espiral', grid: 'damero', archive: 'triangulos',
  anillos: 'sol', zigzag: 'espiral', rombos: 'damero', flor: 'yaz',
}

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
      {art === 'yaz' && (
        <g {...line} strokeWidth="22">
          <path d="M100 16V184" />
          <path d="M48 26Q60 20 61 40C63 66 78 80 100 80S137 66 139 40Q140 20 152 26" />
          <path d="M48 174Q60 180 61 160C63 134 78 120 100 120S137 134 139 160Q140 180 152 174" />
        </g>
      )}
    </svg>
  )
}
