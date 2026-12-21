import { useRef } from 'react'
import { gsap, MQ, useGsap } from '../lib/gsap'
import { Button } from '../components/Button'
import { palette } from '../data/site'

export const OPEN_IDEA_FORM = 'sietededos:abrir-formulario'

/** Formas geométricas: posición (%), tamaño, velocidad de scroll y giro. */
const shapes = [
  { k: 'circle', c: palette.teal, x: 6, y: 12, s: 120, sp: -120, r: 0 },
  { k: 'half', c: palette.sun, x: 82, y: 8, s: 150, sp: 90, r: 120 },
  { k: 'tri', c: palette.rose, x: 70, y: 70, s: 110, sp: -160, r: -90 },
  { k: 'ring', c: palette.ink, x: 40, y: 78, s: 70, sp: 70, r: 0 },
  { k: 'square', c: palette.lavender, x: 92, y: 55, s: 60, sp: -60, r: 180 },
  { k: 'dot', c: palette.tangerine, x: 22, y: 80, s: 36, sp: 140, r: 0 },
] as const

function Shape({ k, c }: { k: (typeof shapes)[number]['k']; c: string }) {
  switch (k) {
    case 'circle':
    case 'dot':
      return <circle cx="50" cy="50" r="48" fill={c} />
    case 'half':
      return <path d="M2 50a48 48 0 0 1 96 0Z" fill={c} />
    case 'tri':
      return <path d="M50 4 96 92H4Z" fill={c} />
    case 'ring':
      return <circle cx="50" cy="50" r="42" fill="none" stroke={c} strokeWidth="8" />
    case 'square':
      return <rect x="6" y="6" width="88" height="88" rx="10" fill={c} />
  }
}

export function OpenSpace() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      q('.shape').forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: -shapes[i].sp / 2, rotation: 0 },
          { y: shapes[i].sp / 2, rotation: shapes[i].r, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1 } },
        )
      })
      gsap.from(q('.idea-title > span > span'), { yPercent: 110, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from(q('.idea-rest'), { y: 40, autoAlpha: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: 'top 65%' } })
      const path = root.current!.querySelector<SVGPathElement>('.squiggle')!
      const len = path.getTotalLength()
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'center 45%', scrub: true } })
    })
    // Las formas se apartan suavemente del cursor
    mm.add(MQ.finePointer, () => {
      const layer = q('.shape-layer')[0] as HTMLElement
      const xTo = gsap.quickTo(layer, 'x', { duration: 1.2, ease: 'power3.out' })
      const yTo = gsap.quickTo(layer, 'y', { duration: 1.2, ease: 'power3.out' })
      const onMove = (e: PointerEvent) => {
        const r = root.current!.getBoundingClientRect()
        xTo(((e.clientX - r.left) / r.width - 0.5) * -30)
        yTo(((e.clientY - r.top) / r.height - 0.5) * -20)
      }
      root.current!.addEventListener('pointermove', onMove)
      return () => root.current?.removeEventListener('pointermove', onMove)
    })
  })

  return (
    <section ref={root} id="participa" aria-labelledby="idea-title" className="relative isolate overflow-hidden bg-mint py-28 max-md:py-16 md:py-40">
      <div className="shape-layer pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {shapes.map((s, i) => (
          <svg
            key={i}
            viewBox="0 0 100 100"
            className="shape absolute"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `clamp(${s.s * 0.45}px, ${s.s / 12}vw, ${s.s}px)` }}
          >
            <Shape k={s.k} c={s.c} />
          </svg>
        ))}
      </div>

      <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 max-md:gap-6 md:px-10 lg:grid-cols-[auto_1fr_auto] lg:gap-14">
        <h2 id="idea-title" className="idea-title display text-[clamp(52px,8vw,120px)] max-md:text-[44px]">
          <span className="block overflow-hidden pb-[0.05em]"><span className="block font-extrabold">¿Tienes</span></span>
          <span className="block overflow-hidden pb-[0.05em]"><span className="block font-extrabold">una idea?</span></span>
        </h2>
        <div className="idea-rest flex items-center gap-8">
          <span className="hidden h-28 w-[3px] shrink-0 bg-ink lg:block" aria-hidden="true" />
          <p className="max-w-[36ch] text-[clamp(19px,1.6vw,23px)] leading-snug max-md:text-[17px]">
            Queremos conocer propuestas, colaboraciones y nuevas iniciativas que sumen a la vida cultural de Fuerteventura.
          </p>
        </div>
        <div className="idea-rest relative">
          <svg viewBox="0 0 260 90" className="pointer-events-none absolute -top-24 right-0 hidden w-[260px] lg:block" aria-hidden="true">
            <path className="squiggle" d="M4 60 C60 10 140 6 170 34 c22 22 -8 46 -26 30 -18 -16 10 -44 54 -42 20 1 40 6 56 14 m-14 -14 16 14 -18 8" fill="none" stroke={palette.ink} strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <Button
            href="#banco-de-ideas"
            className="!px-8 !text-[19px] uppercase"
            onClick={() => window.dispatchEvent(new Event(OPEN_IDEA_FORM))}
          >
            Participa
          </Button>
        </div>
      </div>
    </section>
  )
}
