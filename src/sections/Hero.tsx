import { useRef } from 'react'
import { gsap, MQ, useGsap } from '../lib/gsap'
import { Button } from '../components/Button'
import { ArrowDown, ArrowUpRight } from '../components/Icons'
import { sections } from '../data/sections'

/** Primera sección visible después de la portada (destino de «Conócenos» y de la flecha). */
const nextSection = () => (sections.asociacion ? '#asociacion' : sections.lineas ? '#lineas' : '#banco-de-ideas')

/**
 * Tarjetas de la composición 7/2.
 * `rest`: posición apilada inicial · `open`: posición separada al hacer scroll.
 * x/y en % del tamaño de la tarjeta, r en grados.
 */
const backCards = [
  { word: 'Proyectos', bg: 'bg-lavender', text: 'text-paper', rest: { x: 22, y: -7, r: 16 }, open: { x: 66, y: 44, r: 13 }, mobileR: -7, z: 'z-[1] max-lg:z-[2]' },
  { word: 'Comunidad', bg: 'bg-mint', text: 'text-ink', rest: { x: 15, y: -5, r: 10 }, open: { x: -62, y: 40, r: -11 }, mobileR: 7, z: 'z-[2] max-lg:z-[1]' },
  { word: 'Creatividad', bg: 'bg-sun', text: 'text-ink', rest: { x: 8, y: -3, r: 4 }, open: { x: 58, y: -44, r: 8 }, z: 'z-[3]' },
  { word: 'Arte', bg: 'bg-tangerine', text: 'text-ink', rest: { x: 3, y: -1, r: -1 }, open: { x: -56, y: -46, r: -8 }, z: 'z-[4]' },
]

/** Órbita alrededor de las tarjetas (unidades del viewBox 400×400). Subida para no pasar por «Te contamos quiénes somos». */
const ORBIT = { rx: 184, ry: 62, cy: 168, tilt: -14 }
/** Media elipse: la de arriba (delante) o la de abajo (detrás). */
const orbitArc = (front: boolean) =>
  `M ${200 - ORBIT.rx} ${ORBIT.cy} A ${ORBIT.rx} ${ORBIT.ry} 0 0 ${front ? 1 : 0} ${200 + ORBIT.rx} ${ORBIT.cy}`

export function Hero() {
  const next = nextSection()
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()

    // Estado de partida (sin animación): tarjetas apiladas
    backCards.forEach((c, i) => gsap.set(q('.hero-card')[i], { xPercent: c.rest.x, yPercent: c.rest.y, rotation: c.rest.r }))
    gsap.set(q('.hero-front'), { rotation: -6 })

    /** Línea de tiempo de separación, ligada al scroll. */
    const buildSpread = (amount: number) => {
      const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 } })
      backCards.forEach((c, i) => {
        tl.fromTo(
          q('.hero-card')[i],
          { xPercent: c.rest.x, yPercent: c.rest.y, rotation: c.rest.r },
          {
            xPercent: c.rest.x + (c.open.x - c.rest.x) * amount,
            yPercent: c.rest.y + (c.open.y - c.rest.y) * amount,
            // En móvil las de abajo se inclinan al revés para no taparse las palabras
            rotation: amount < 1 && 'mobileR' in c ? c.mobileR : c.open.r,
          },
          i * 0.06,
        )
        tl.fromTo(q('.hero-word')[i], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.35 + i * 0.08)
      })
      tl.fromTo(q('.hero-front'), { rotation: -6, scale: 1 }, { rotation: 3, scale: 0.94 }, 0)
        .to(q('.hero-seven'), { xPercent: -10, rotation: -4 }, 0)
        .to(q('.hero-two'), { xPercent: 10, rotation: 4 }, 0)
        .to(q('.hero-orbit'), { scale: 1.35, rotation: 18 }, 0)
        .to(q('.hero-cue'), { autoAlpha: 0, duration: 0.2 }, 0)
      return tl
    }

    // Entrada al cargar + punto que orbita
    mm.add(MQ.motion, () => {
      // Movimiento continuo: cada tarjeta gira despacio alrededor del centro, con su propio desfase
      const floats = q('.hero-float')
      const amp = window.matchMedia('(min-width: 1024px)').matches ? 1 : 0.6
      const idle = { t: 0 }
      gsap.to(idle, {
        t: Math.PI * 2,
        duration: 12,
        ease: 'none',
        repeat: -1,
        onUpdate: () =>
          floats.forEach((el, i) => {
            const ph = i * 1.3
            const front = i === floats.length - 1
            gsap.set(el, {
              x: Math.cos(idle.t + ph) * (front ? 8 : 16) * amp,
              y: Math.sin(idle.t + ph) * (front ? 10 : 18) * amp,
              rotation: Math.sin(idle.t + ph) * (front ? 2.5 : 5),
            })
          }),
      })

      // El punto recorre la órbita: por delante en la mitad de arriba y por detrás en la de abajo
      const moonFront = q('.hero-moon-front')[0]
      const moonBack = q('.hero-moon-back')[0]
      const orbit = { a: 0 }
      gsap.to(orbit, {
        a: Math.PI * 2,
        duration: 14,
        ease: 'none',
        repeat: -1,
        onUpdate: () => {
          const s = Math.sin(orbit.a)
          const attr = { cx: 200 + ORBIT.rx * Math.cos(orbit.a), cy: ORBIT.cy + ORBIT.ry * s }
          gsap.set(moonFront, { attr, autoAlpha: s <= 0 ? 1 : 0 })
          gsap.set(moonBack, { attr, autoAlpha: s > 0 ? 1 : 0 })
        },
      })
      const intro = gsap.timeline({ delay: 0.15 })
      intro
        .from(q('.hero-line > span'), { yPercent: 110, duration: 1.1, stagger: 0.08, ease: 'expo.out' })
        .from(q('.hero-fade'), { y: 20, autoAlpha: 0, stagger: 0.1, duration: 0.8 }, '-=0.7')
        .from(q('.hero-deal'), { y: 320, autoAlpha: 0, stagger: { each: 0.08, from: 'end' }, duration: 1.2, ease: 'expo.out' }, 0.1)
    })

    // Escritorio: la portada se fija un momento mientras las tarjetas se separan
    mm.add(MQ.desktop, () => {
      const tl = buildSpread(1)
      gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: '+=90%', scrub: 0.8, pin: true, anticipatePin: 1 },
      })
        .add(tl, 0)
        .to(q('.hero-copy'), { y: -60, autoAlpha: 0.35, ease: 'none', duration: 0.6 }, 0.4)

      // Las tarjetas responden al cursor
      const stage = q('.hero-tilt')[0] as HTMLElement
      if (window.matchMedia(MQ.finePointer).matches) {
        const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.8, ease: 'power3.out' })
        const ry = gsap.quickTo(stage, 'rotationY', { duration: 0.8, ease: 'power3.out' })
        const onMove = (e: PointerEvent) => {
          const r = root.current!.getBoundingClientRect()
          ry(((e.clientX - r.left) / r.width - 0.5) * 14)
          rx(-((e.clientY - r.top) / r.height - 0.5) * 10)
        }
        root.current!.addEventListener('pointermove', onMove)
        return () => root.current?.removeEventListener('pointermove', onMove)
      }
    })

    // Móvil y tablet: sin fijar la página; las tarjetas se abren al pasar por ellas
    mm.add(MQ.mobile, () => {
      const tl = buildSpread(0.62)
      // Empieza en cuanto se hace scroll y termina cuando las tarjetas están en el centro de la pantalla
      gsap.timeline({ scrollTrigger: { trigger: q('.hero-stage')[0], start: () => 0, end: 'center 52%', scrub: 0.6, invalidateOnRefresh: true } }).add(tl)
    })

    // Movimiento reducido: composición abierta y estática
    mm.add(MQ.reduced, () => {
      buildSpread(0.62).progress(1)
    })
  })

  return (
    <section
      ref={root}
      id="inicio"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-sky pt-[var(--header-h)] lg:h-svh lg:min-h-[640px]"
    >
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-1 items-center gap-6 px-5 pb-10 pt-10 max-md:pb-4 max-md:pt-7 md:px-10 lg:grid-cols-[1.05fr_1fr] lg:pb-0 lg:pt-0">
        <div className="hero-copy relative z-10">
          <h1 id="hero-title" className="display text-[clamp(42px,5.7vw,100px)]">
            <span className="hero-line block overflow-hidden pb-[0.06em]"><span className="block">La cultura</span></span>
            <span className="hero-line block overflow-hidden pb-[0.06em]"><span className="block">no se consume.</span></span>
            <span className="hero-line block overflow-hidden pb-[0.06em]"><b className="block">Se construye</b></span>
            <span className="hero-line block overflow-hidden pb-[0.06em]"><b className="block">juntos.</b></span>
          </h1>
          <p className="hero-fade mt-6 max-w-[34ch] text-[clamp(18px,1.5vw,22px)] leading-snug max-md:mt-4 max-md:text-[16px]">
            Somos una asociación sociocultural que impulsa el arte, la creatividad y los proyectos colectivos en Fuerteventura.
          </p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3 max-md:mt-5 max-md:gap-2">
            <Button href={next}>Conócenos</Button>
            {sections.proyectos ? (
              <Button href="#proyectos" variant="outline">
                Ver proyectos
              </Button>
            ) : (
              <Button href="#banco-de-ideas" variant="outline">
                Proponer una idea
              </Button>
            )}
          </div>
        </div>

        {/* Composición 7/2 */}
        <div className="hero-stage relative mx-auto mt-10 grid aspect-square max-md:mt-6 w-full max-w-[560px] place-items-center [perspective:1200px] lg:mt-0 lg:max-w-none">
          {/* Órbita en dos mitades: la de abajo pasa por detrás de las tarjetas y la de arriba por delante */}
          <svg className="hero-orbit pointer-events-none absolute inset-[-6%] z-0 overflow-visible" viewBox="0 0 400 400" aria-hidden="true">
            <g transform={`rotate(${ORBIT.tilt} 200 200)`}>
              <path d={orbitArc(false)} fill="none" stroke="#fff" strokeWidth="3" />
              <circle className="hero-moon-back" cx={200 + ORBIT.rx} cy={ORBIT.cy} r="9" fill="#fff" />
            </g>
          </svg>
          <div className="hero-tilt relative z-10 grid h-full w-full place-items-center [transform-style:preserve-3d]">
            {backCards.map((c) => (
              // En móvil «Proyectos» pasa por encima de «Comunidad» para que se lean las dos palabras
              <div key={c.word} className={`hero-float pointer-events-none absolute inset-0 grid place-items-center ${c.z}`}>
              <div
                className={`hero-card hero-deal absolute w-[clamp(160px,44vw,260px)] lg:w-[clamp(200px,19vw,320px)] aspect-[3/4] rounded-[clamp(18px,2vw,28px)] ${c.bg} ${c.text} shadow-[0_24px_60px_-28px_rgba(16,16,16,.45)] [container-type:inline-size]`}
                aria-hidden="true"
              >
                {/* En móvil la palabra va en la esquina que queda al descubierto al abrir las tarjetas */}
                <span className={`hero-word display absolute text-[12.5cqw] font-extrabold left-[8%] ${c.open.x > 0 ? 'max-lg:left-auto max-lg:right-[8%] max-lg:text-right' : ''} ${c.open.y > 0 ? 'bottom-[7%]' : 'top-[7%]'}`}>{c.word}</span>
                <span className={`absolute text-[6cqw] font-semibold opacity-60 right-[8%] ${c.open.x > 0 ? 'max-lg:right-auto max-lg:left-[8%]' : ''} ${c.open.y > 0 ? 'top-[7%]' : 'bottom-[7%]'}`}>7/2</span>
              </div>
              </div>
            ))}
            <div className="hero-float pointer-events-none absolute inset-0 z-[5] grid place-items-center">
            <a
              href={next}
              className="hero-front hero-deal group pointer-events-auto absolute flex w-[clamp(160px,44vw,260px)] lg:w-[clamp(200px,19vw,320px)] aspect-[3/4] flex-col justify-between rounded-[clamp(18px,2vw,28px)] bg-rose p-[7%] shadow-[0_30px_70px_-25px_rgba(16,16,16,.55)] [container-type:inline-size]"
              aria-label="Siete de Dos: te contamos quiénes somos"
              data-cursor="big"
            >
              <ArrowUpRight className="ml-auto size-[11cqw] transition-transform duration-500 group-hover:rotate-45" />
              <span className="flex items-baseline justify-center font-extrabold leading-none tracking-[-0.07em] text-[40cqw]" aria-hidden="true">
                <span className="hero-seven inline-block">7</span>
                <span className="inline-block -mx-[0.04em] font-bold">/</span>
                <span className="hero-two inline-block">2</span>
              </span>
              <span className="text-[7.4cqw] font-medium uppercase leading-[1.05]" aria-hidden="true">
                Te contamos
                <br />
                quiénes somos
              </span>
            </a>
            </div>
          </div>
          <svg className="hero-orbit pointer-events-none absolute inset-[-6%] z-20 overflow-visible" viewBox="0 0 400 400" aria-hidden="true">
            <g transform={`rotate(${ORBIT.tilt} 200 200)`}>
              <path d={orbitArc(true)} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
              <circle className="hero-moon-front" cx={200 + ORBIT.rx} cy={ORBIT.cy} r="9" fill="#fff" />
            </g>
          </svg>
        </div>
      </div>

      <a
        href={next}
        className="hero-cue absolute bottom-6 right-5 z-20 hidden items-end gap-3 text-[13px] font-semibold uppercase leading-tight md:right-10 lg:flex"
        data-cursor="big"
      >
        <span>
          Desliza
          <br />
          para descubrir
        </span>
        <ArrowDown className="size-7 animate-bounce [animation-duration:2.2s]" />
      </a>
    </section>
  )
}
