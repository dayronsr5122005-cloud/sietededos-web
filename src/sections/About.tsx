import type { CSSProperties } from 'react'
import { useRef } from 'react'
import { gsap, MQ, ScrollTrigger, useGsap } from '../lib/gsap'
import { Words } from '../components/Words'
import { palette } from '../data/site'
import { canaryIslands } from '../data/canarias'

// Colores que no coinciden con ningún fondo de la sección (azul, rosa y amarillo)
const values = [
  { t: 'El arte como motor de cambio', c: 'bg-tangerine' },
  { t: 'Conectar personas con inquietudes artísticas', c: 'bg-paper' },
  { t: 'Compartir recursos, conocimientos y oportunidades', c: 'bg-mint' },
  { t: 'Crear proyectos culturales de manera colaborativa', c: 'bg-teal' },
  { t: 'Un espacio abierto a nuevas ideas y disciplinas', c: 'bg-lavender' },
]

/** Posición del nombre de cada isla en el lienzo del mapa. */
const islandLabels: Record<string, { x: number; y: number; a?: 'start' | 'end' | 'middle' }> = {
  'El Hierro': { x: 62, y: 252 },
  'La Palma': { x: 80, y: 100 },
  'La Gomera': { x: 125, y: 228, a: 'middle' },
  Tenerife: { x: 214, y: 108, a: 'middle' },
  'Gran Canaria': { x: 318, y: 248, a: 'middle' },
  Lanzarote: { x: 516, y: 60, a: 'end' },
  'La Graciosa': { x: 560, y: 18, a: 'end' },
}

/**
 * Mapa de las Islas Canarias: bloques planos sobre el color de la sección,
 * con Fuerteventura destacada. Se construye isla a isla al hacer scroll.
 */
function Islands() {
  const fv = canaryIslands.find((i) => i.name === 'Fuerteventura')!
  const others = canaryIslands.filter((i) => i !== fv)
  return (
    <svg
      viewBox="0 -10 600 326"
      className="isl-map w-full overflow-visible"
      role="img"
      aria-label="Mapa de las Islas Canarias. Fuerteventura aparece destacada, unida con líneas al resto de islas."
    >
      {others
        .filter((i) => i.name !== 'La Graciosa')
        .map((i) => (
          <path
            key={`l-${i.name}`}
            className="isl-line"
            d={`M${fv.cx} ${fv.cy} Q${(fv.cx + i.cx) / 2} ${Math.min(fv.cy, i.cy) - 50} ${i.cx} ${i.cy}`}
            fill="none"
            stroke={palette.ink}
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.45"
          />
        ))}
      <g style={{ filter: 'drop-shadow(0 10px 14px rgba(16,16,16,.18))' }}>
        {others.map((i) => (
          <path key={i.name} className="isl-dot" d={i.d} fill="#FFFFFF" />
        ))}
        <circle className="isl-pulse" cx={fv.cx - 12} cy={fv.cy + 14} r="66" fill={palette.lavender} opacity="0.3" />
        <path className="isl-main" d={fv.d} fill={palette.lavender} />
      </g>
      {Object.entries(islandLabels).map(([name, l]) => (
        <text key={name} className="isl-label max-sm:hidden" x={l.x} y={l.y} textAnchor={l.a ?? 'start'} fontSize="15" fontWeight="700" fill={palette.ink}>
          {name.toUpperCase()}
        </text>
      ))}
      <g className="isl-label">
        <text x="598" y="276" textAnchor="end" fontSize="26" fontWeight="850" letterSpacing="-1" fill={palette.ink}>
          FUERTEVENTURA
        </text>
        <rect x="486" y="286" width="112" height="26" rx="13" fill={palette.lavender} />
        <text x="542" y="304" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
          AQUÍ ESTAMOS
        </text>
      </g>
    </svg>
  )
}

export function About() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()

    mm.add(MQ.motion, () => {
      // Transición de color de fondo entre bloques
      q<HTMLElement>('[data-bg]').forEach((el) => {
        const color = el.dataset.bg!
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && gsap.to(root.current, { backgroundColor: color, duration: 0.8, ease: 'power2.out', overwrite: 'auto' }),
        })
      })

      // Textos que aparecen palabra a palabra con el scroll
      q<HTMLElement>('.reveal-words').forEach((el) => {
        gsap.fromTo(
          el.querySelectorAll('.w'),
          { opacity: 0.14 },
          { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } },
        )
      })

      // Titulares que suben
      q('.rise').forEach((el) =>
        gsap.from(el, { yPercent: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
      )

      // Paneles divididos que se cruzan
      gsap.fromTo(q('.split-l'), { xPercent: -8 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: q('.split')[0], start: 'top bottom', end: 'top 30%', scrub: true } })
      gsap.fromTo(q('.split-r'), { xPercent: 8 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: q('.split')[0], start: 'top bottom', end: 'top 30%', scrub: true } })

      // Valores: entran escalonados
      gsap.from(q('.value'), { y: 60, autoAlpha: 0, rotation: () => gsap.utils.random(-6, 6), stagger: 0.09, duration: 0.9, scrollTrigger: { trigger: q('.values')[0], start: 'top 80%' } })

      // Islas: el mapa se construye con el scroll, de oeste a este, y termina en Fuerteventura
      const isl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: q('.isl-map')[0], start: 'top 90%', end: 'center 50%', scrub: 0.8 },
      })
      isl
        .from(q('.isl-dot'), { x: -50, y: 20, autoAlpha: 0, transformOrigin: '50% 50%', scale: 0.6, stagger: 0.12, duration: 0.5 })
        .from(q('.isl-main'), { scale: 0.2, rotation: -30, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.6)' }, '-=0.2')
        .fromTo(q('.isl-line'), { strokeDasharray: 700, strokeDashoffset: 700 }, { strokeDashoffset: 0, stagger: 0.06, duration: 0.6 }, '-=0.3')
        .from(q('.isl-label'), { autoAlpha: 0, y: 10, stagger: 0.04, duration: 0.3 }, '-=0.5')
      gsap.fromTo(q('.isl-pulse'), { scale: 0.6, opacity: 0.45, transformOrigin: '50% 50%' }, { scale: 1.2, opacity: 0, duration: 2.4, ease: 'power1.out', repeat: -1 })
    })
  })

  return (
    <section ref={root} id="asociacion" aria-labelledby="about-title" className="relative bg-paper">
      {/* 1 · Qué es */}
      <div data-bg={palette.sky} style={{ '--block-bg': palette.sky } as CSSProperties} className="mx-auto max-w-[1240px] px-5 pb-24 pt-28 max-md:pb-14 max-md:pt-16 md:px-10 md:pb-36 md:pt-40">
        <h2 id="about-title" className="rise display text-[clamp(40px,6.4vw,96px)]">
          ¿Qué es <b>Siete</b> de <b>Dos</b>?
        </h2>
        <p className="reveal-words mt-10 max-w-[26ch] text-[clamp(26px,3.6vw,52px)] max-md:mt-6 max-md:text-[24px] leading-[1.08] tracking-[-0.03em] md:ml-[18%]">
          <Words parts={['Es una', { b: 'asociación sociocultural' }, 'formada por personas con', { b: 'inquietudes artísticas' }, 'que creen en', { b: 'el arte como motor de cambio.' }]} />
        </p>
      </div>

      {/* 2 · Bloques divididos */}
      <div className="split grid overflow-hidden md:grid-cols-2">
        <div className="split-l flex items-end bg-lavender px-5 py-16 max-md:py-10 md:px-10 md:py-24">
          <p className="display max-w-[16ch] text-[clamp(30px,3.6vw,56px)] !leading-[0.98] max-md:max-w-none max-md:text-[26px]">
            Arte, creatividad, creación artística, participación social y desarrollo de proyectos culturales en <i className="font-normal">Fuerteventura</i>.
          </p>
        </div>
        <div className="split-r flex flex-col justify-center gap-8 bg-paper px-5 py-16 text-[clamp(18px,1.6vw,23px)] leading-snug max-md:gap-4 max-md:py-10 max-md:text-[17px] md:px-14 md:py-24">
          <p className="max-w-[34ch]">
            Es un espacio de <b>conexión</b> entre la <b>formación académica y el mundo profesional</b>, favoreciendo el intercambio de conocimientos, <b>experiencias</b> y <b>oportunidades</b>.
          </p>
          <p className="max-w-[34ch] max-md:hidden">
            Es una estructura abierta, capaz de acoger <b>nuevas ideas y facilitar que los proyectos</b> puedan desarrollarse con libertad e independencia.
          </p>
        </div>
      </div>

      {/* 3 · Manifiesto */}
      <div data-bg={palette.rose} style={{ '--block-bg': palette.rose } as CSSProperties} className="mx-auto max-w-[1240px] px-5 py-28 max-md:py-16 md:px-10 md:py-40">
        <p className="mb-8 text-[clamp(40px,5vw,72px)] font-extrabold tracking-[-0.06em] max-md:mb-4 max-md:text-[34px]" aria-hidden="true">7/2</p>
        <blockquote className="reveal-words display max-w-[22ch] text-[clamp(32px,5.2vw,80px)] font-semibold max-md:text-[28px]">
          <Words parts={['Entendemos la cultura no como algo que se consume, sino como algo que se', { b: 'construye' }, 'colectivamente.']} />
        </blockquote>
      </div>

      {/* 4 · Valores + islas */}
      <div data-bg={palette.sun} style={{ '--block-bg': palette.sun } as CSSProperties} className="mx-auto max-w-[1240px] px-5 pb-28 max-md:pb-16 md:px-10 md:pb-40">
        <ul className="values grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {values.map((v, i) => (
            <li
              key={v.t}
              className={`value flex min-h-28 flex-col justify-between gap-3 rounded-[18px] ${v.c} p-4 text-[16px] font-semibold leading-tight last:col-span-2 sm:min-h-44 sm:rounded-[22px] sm:p-5 sm:text-[19px] lg:last:col-span-1 ${v.c === 'bg-lavender' || v.c === 'bg-teal' ? 'text-paper' : ''} ${i % 2 ? 'lg:translate-y-8' : ''}`}
            >
              <span aria-hidden="true" className="text-[13px] font-bold opacity-70 sm:text-[15px]">7/{i + 1}</span>
              {v.t}
            </li>
          ))}
        </ul>
        <div className="isl-band mt-16 grid items-center gap-10 max-md:mt-12 max-md:gap-6 md:mt-20 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <div>
            <p className="reveal-words display text-[clamp(30px,3.8vw,58px)] max-md:text-[26px]">
              <Words parts={[{ b: 'Siete' }, 'de', { b: 'Dos' }, 'será, en buena medida, lo que sus participantes quieran construir juntos.']} />
            </p>
            <p className="mt-6 max-w-[38ch] text-[17px] leading-snug max-md:mt-4 max-md:text-[16px]">
              Trabajamos desde <b>Fuerteventura</b>, abiertos a colaborar con personas y entidades de <b>todas las islas</b>.
            </p>
          </div>
          <Islands />
        </div>
      </div>
    </section>
  )
}
