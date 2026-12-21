import { useCallback, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { gsap, MQ, ScrollTrigger, useGsap, prefersReducedMotion } from '../lib/gsap'
import { projects } from '../data/projects'
import { projectHref } from '../lib/router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from '../components/Icons'
import { ProjectArt } from '../components/ProjectArt'
import { Photo } from '../components/Photo'

const cardBg: Record<string, string> = {
  sky: 'bg-sky',
  rose: 'bg-rose',
  sun: 'bg-sun',
  mint: 'bg-mint',
  tangerine: 'bg-tangerine',
  lavender: 'bg-lavender',
  teal: 'bg-teal',
  ink: 'bg-ink',
}


type Mode = 'wide' | 'narrow'

/** Posición de cada tarjeta según su distancia `d` a la tarjeta activa. */
function place(d: number, mode: Mode) {
  const wide = mode === 'wide'
  // En móvil/tablet las tarjetas se centran desde left/top 50%
  const o = wide ? 0 : -50
  if (d >= 0) {
    return {
      xPercent: o + d * (wide ? 30 : 7),
      yPercent: o + d * (wide ? 3 : -5),
      scale: 1 - d * (wide ? 0.1 : 0.05),
      rotation: d * (wide ? 3.5 : 3),
      opacity: gsap.utils.clamp(0, 1, (wide ? 3.6 : 2.8) - d),
      zIndex: Math.round(100 - d * 10),
      pointerEvents: 'auto',
    }
  }
  // Tarjetas que ya han pasado: se deslizan por detrás y desaparecen
  return {
    xPercent: o + d * (wide ? 42 : 60),
    yPercent: o - d * (wide ? 10 : 4),
    scale: 1 + d * 0.12,
    rotation: d * 9,
    opacity: gsap.utils.clamp(0, 1, 1 + d * 1.15),
    zIndex: Math.round(100 + d * 20),
    // Ya pasada: no debe tapar las flechas ni recibir clics aunque sea invisible
    pointerEvents: d <= -0.5 ? 'none' : 'auto',
  }
}

/** Escritorio: scroll extra con el primer proyecto quieto (en alturas de pantalla) y scroll por tarjeta. */
const HOLD = 0.7
const STEP = 0.75

export function Projects() {
  const TOTAL = projects.length + 1 // + tarjeta «propón un proyecto»
  const root = useRef<HTMLElement>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const state = useRef({ p: 0, mode: 'wide' as Mode })
  const stRef = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)
  const swipe = useRef<number | null>(null)

  const render = useCallback(() => {
    const { p, mode } = state.current
    cards.current.forEach((el, i) => el && gsap.set(el, place(i - p, mode)))
    const idx = Math.round(p)
    setActive((a) => (a === idx ? a : idx))
  }, [])

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()

    // Escritorio: la sección se fija y el scroll recorre la baraja
    mm.add(MQ.desktop, () => {
      state.current.mode = 'wide'
      state.current.p = 0
      render()
      // Recorrido: primero una pausa con el primer proyecto quieto y luego un tramo por tarjeta
      const hold = () => window.innerHeight * HOLD
      const step = () => window.innerHeight * STEP
      const total = () => hold() + (TOTAL - 1) * step()
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: () => `+=${total()}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        snap: {
          snapTo: (value: number) => {
            const points = [0, ...Array.from({ length: TOTAL - 1 }, (_, k) => (hold() + (k + 1) * step()) / total())]
            return points.reduce((a, b) => (Math.abs(b - value) < Math.abs(a - value) ? b : a))
          },
          duration: { min: 0.25, max: 0.7 },
          delay: 0.12,
          ease: 'power2.inOut',
        },
        onUpdate(self) {
          const px = self.progress * total()
          state.current.p = gsap.utils.clamp(0, TOTAL - 1, (px - hold()) / step())
          render()
        },
      })
      stRef.current = st
      gsap.from(q('.proj-head > *'), { y: 50, autoAlpha: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      return () => {
        stRef.current = null
      }
    })

    // Móvil, tablet o movimiento reducido: la baraja avanza con botones y gestos
    mm.add(`${MQ.mobile}, ${MQ.reduced}`, () => {
      state.current.mode = window.matchMedia('(min-width: 1024px)').matches ? 'wide' : 'narrow'
      state.current.p = 0
      render()
    })
  })

  const goTo = useCallback(
    (i: number) => {
      const target = gsap.utils.clamp(0, TOTAL - 1, i)
      const st = stRef.current
      if (st) {
        // En escritorio movemos el scroll; la baraja lo sigue
        const vh = window.innerHeight
        const y = st.start + (target === 0 ? 0 : vh * HOLD + target * vh * STEP)
        window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        return
      }
      gsap.to(state.current, { p: target, duration: prefersReducedMotion() ? 0 : 0.75, ease: 'power3.inOut', onUpdate: render, overwrite: true })
    },
    [render],
  )

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(active + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(active - 1)
    }
  }

  // Clic en una tarjeta que no está delante: primero la traemos al frente
  const onCardClick = (i: number) => (e: MouseEvent) => {
    if (i !== active) {
      e.preventDefault()
      goTo(i)
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') swipe.current = e.clientX
  }
  const onPointerUp = (e: PointerEvent) => {
    if (swipe.current === null) return
    const dx = e.clientX - swipe.current
    swipe.current = null
    if (Math.abs(dx) > 45) goTo(active + (dx < 0 ? 1 : -1))
  }

  const current = projects[active]

  return (
    <section
      ref={root}
      id="proyectos"
      aria-labelledby="proj-title"
      className="on-dark relative overflow-hidden bg-ink text-paper lg:h-svh"
    >
      <div className="mx-auto grid h-full max-w-[1440px] gap-10 px-5 py-24 max-md:gap-6 max-md:py-14 md:px-10 lg:grid-cols-[minmax(300px,0.75fr)_2fr] lg:items-center lg:py-0 lg:pt-[var(--header-h)]">
        <div className="proj-head flex flex-col gap-6">
          <h2 id="proj-title" className="display text-[clamp(40px,3.9vw,60px)]">
            Proyectos <b className="block">destacados</b>
          </h2>
          <p className="max-w-[32ch] text-[16px] leading-snug text-paper/70">
            {projects.some((p) => p.sample)
              ? 'Aquí aparecerán los proyectos de Siete de Dos. Por ahora son tarjetas de ejemplo.'
              : 'Proyectos que estamos construyendo juntos. Pulsa una tarjeta para verlo entero.'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Proyecto anterior"
              aria-controls="proj-deck"
              className="grid size-14 place-items-center rounded-full border-2 border-paper transition-colors hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={active === TOTAL - 1}
              aria-label="Proyecto siguiente"
              aria-controls="proj-deck"
              className="grid size-14 place-items-center rounded-full border-2 border-paper transition-colors hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowRight />
            </button>
            <p className="ml-2 text-[15px] font-semibold tabular-nums" aria-live="polite">
              <span className="sr-only">Tarjeta </span>
              {active + 1} / {TOTAL}
              <span className="sr-only">: {current ? current.title : 'Propón un proyecto'}</span>
            </p>
          </div>
          <ol className="hidden gap-2 lg:flex" aria-label="Ir a un proyecto">
            {Array.from({ length: TOTAL }, (_, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Ir a ${projects[i]?.title ?? 'Propón un proyecto'}`}
                  aria-current={i === active ? 'true' : undefined}
                  className="h-2 w-8 rounded-full bg-paper/25 transition-all duration-500 aria-[current]:w-14 aria-[current]:bg-sun"
                />
              </li>
            ))}
          </ol>
        </div>

        <div
          id="proj-deck"
          className="relative grid h-[min(118vw,540px)] touch-pan-y place-items-center sm:h-[520px] lg:h-[min(64vh,600px)] "
          onKeyDown={onKey}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          role="region"
          aria-roledescription="carrusel"
          aria-label="Baraja de proyectos. Usa las flechas para avanzar."
        >
          {projects.map((p, i) => (
            <a
              key={p.slug}
              ref={(el) => {
                cards.current[i] = el
              }}
              href={projectHref(p.slug)}
              onClick={onCardClick(i)}
              tabIndex={i === active ? 0 : -1}
              aria-hidden={i === active ? undefined : true}
              data-cursor="big"
              className={`group absolute left-1/2 top-1/2 lg:left-0 lg:top-[4vh] flex aspect-[4/5] w-[min(84vw,400px)] flex-col overflow-hidden rounded-[26px] ${cardBg[p.color]} p-6 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)] will-change-transform sm:aspect-[5/4] sm:w-[min(80vw,560px)] sm:p-8 lg:w-[min(42vw,600px)]`}
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-[14px] font-semibold uppercase tracking-wide">{p.kind}</p>
                {p.status && <span className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-[12px] font-bold uppercase">{p.status}</span>}
              </div>
              <h3 className="display mt-4 text-[clamp(38px,6vw,76px)] italic">
                <b>{p.title}</b>
              </h3>
              <div className="mt-auto flex items-end justify-between gap-4">
                <p className="max-w-[28ch] text-[17px] leading-snug">{p.summary}</p>
                {p.cover ? (
                  <Photo
                    img={p.cover}
                    sizes="(min-width: 640px) 160px, 104px"
                    fallbackAlt=""
                    className="size-26 shrink-0 rounded-[18px] border-2 border-ink transition-transform duration-700 group-hover:-rotate-3 sm:size-40"
                  />
                ) : (
                  <ProjectArt art={p.art} className="size-20 shrink-0 transition-transform duration-700 group-hover:rotate-12 sm:size-28" />
                )}
              </div>
              <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-paper">
                Ver proyecto <ArrowUpRight />
              </span>
            </a>
          ))}
          {/* Última tarjeta: invitación a proponer un proyecto */}
          <a
            ref={(el) => {
              cards.current[projects.length] = el
            }}
            href="#banco-de-ideas"
            onClick={onCardClick(projects.length)}
            tabIndex={active === projects.length ? 0 : -1}
            aria-hidden={active === projects.length ? undefined : true}
            data-cursor="big"
            className="group absolute left-1/2 top-1/2 lg:left-0 lg:top-[4vh] flex aspect-[4/5] w-[min(84vw,400px)] flex-col justify-between overflow-hidden rounded-[26px] bg-teal p-6 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)] will-change-transform sm:aspect-[5/4] sm:w-[min(80vw,560px)] sm:p-8 lg:w-[min(42vw,600px)]"
          >
            <Plus className="size-16 transition-transform duration-500 group-hover:rotate-90" />
            <div>
              <h3 className="display text-[clamp(38px,5.4vw,70px)]">
                Tu proyecto <b className="block">aquí</b>
              </h3>
              <p className="mt-3 max-w-[30ch] text-[17px] leading-snug">¿Tienes una idea que encaje en esta baraja? Llévala al banco de ideas.</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  )
}
