import { useRef, type ReactNode } from 'react'
import { gsap, MQ, useGsap } from '../lib/gsap'
import { ArrowUpRight, Camera, Hands, Layers, People } from '../components/Icons'

type Line = {
  n: string
  title: string
  text: string
  more: string
  icon: ReactNode
  base: string
  hover: string
  shape: ReactNode
}

const lines: Line[] = [
  {
    n: '01.',
    title: 'Creación',
    text: 'Impulsamos proyectos artísticos y audiovisuales.',
    more: 'Acompañamos las ideas desde el primer boceto hasta su presentación pública.',
    icon: <Camera />,
    base: 'bg-mint',
    hover: 'group-hover:bg-teal',
    shape: <circle cx="50" cy="50" r="34" />,
  },
  {
    n: '02.',
    title: 'Cultura',
    text: 'Exposiciones, muestras, encuentros y actividades culturales.',
    more: 'Proyecciones, talleres y espacios de intercambio artístico.',
    icon: <Layers />,
    base: 'bg-sun',
    hover: 'group-hover:bg-tangerine',
    shape: <rect x="18" y="18" width="64" height="64" rx="6" />,
  },
  {
    n: '03.',
    title: 'Comunidad',
    text: 'Conectamos personas, disciplinas e ideas.',
    more: 'Un lugar de encuentro entre quien estudia, quien empieza y quien ya crea.',
    icon: <People />,
    base: 'bg-rose',
    hover: 'group-hover:bg-lavender',
    shape: <path d="M50 14 86 80H14Z" />,
  },
  {
    n: '04.',
    title: 'Colaboración',
    text: 'Generamos oportunidades y redes de trabajo.',
    more: 'Con instituciones, colectivos y entidades de todas las islas.',
    icon: <Hands />,
    base: 'bg-tangerine',
    hover: 'group-hover:bg-sky',
    shape: <path d="M14 50a36 36 0 0 1 72 0Z" />,
  },
]

export function Lines() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      gsap.from(q('.line-title > span'), {
        yPercent: 105,
        stagger: 0.08,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
      gsap.from(q('.line-card'), {
        y: 120,
        rotation: (i: number) => [-7, 5, -4, 8][i],
        autoAlpha: 0,
        stagger: 0.12,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.line-grid')[0], start: 'top 82%' },
      })
    })
  })

  return (
    <section ref={root} id="lineas" aria-labelledby="lines-title" className="relative bg-bone py-24 max-md:py-14 md:py-32">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 max-md:gap-7 md:px-10 xl:grid-cols-[300px_1fr] xl:items-center">
        <div>
          <h2 id="lines-title" className="line-title display text-[clamp(40px,5vw,64px)] max-md:text-[34px]">
            <span className="block overflow-hidden"><span className="block">Nuestras</span></span>
            <span className="-mt-[0.2em] block overflow-hidden pt-[0.2em]"><b className="block">líneas de</b></span>
            <span className="block overflow-hidden"><b className="block">trabajo</b></span>
          </h2>
          <ArrowUpRight className="mt-4 size-9 rotate-90 max-md:hidden xl:rotate-0" />
        </div>

        <ul className="line-grid grid gap-4 max-sm:grid-cols-2 max-sm:gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-0 xl:pl-6 xl:pr-8">
          {lines.map((l, i) => (
            <li key={l.title} className="line-card relative" style={{ zIndex: 4 - i }}>
              <article
                className={`group relative h-full origin-bottom transition-[transform,z-index] duration-500 ease-out-soft hover:z-10 hover:-translate-y-2 hover:scale-[1.05] xl:-skew-x-[7deg] xl:hover:scale-[1.07] ${i > 0 ? 'xl:-ml-3' : ''}`}
              >
                <div
                  className={`relative flex h-full min-h-[230px] flex-col overflow-hidden rounded-[20px] p-6 max-sm:min-h-[190px] max-sm:rounded-[18px] max-sm:p-4 transition-colors duration-500 xl:min-h-[300px] xl:px-8 ${l.base} ${l.hover} shadow-[0_18px_40px_-26px_rgba(16,16,16,.5)]`}
                >
                  <div className="@container flex h-full flex-col xl:skew-x-[7deg]">
                    <p className="display text-[clamp(30px,2.6vw,40px)] max-sm:text-[24px]">
                      <b>{l.n}</b>
                    </p>
                    {/* Mismo tamaño en las cuatro tarjetas y la palabra más larga («Colaboración») cabe entera */}
                    <h3 className="display mt-1" style={{ fontSize: 'min(clamp(26px, 2.1vw, 32px), calc(100cqw / 8.2))' }}>
                      <b>{l.title}</b>
                    </h3>
                    <div className="mt-4 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 max-sm:mt-2 max-sm:scale-90 max-sm:origin-left">{l.icon}</div>
                    <p className="mt-auto pt-6 text-[17px] font-medium leading-snug max-sm:pt-3 max-sm:text-[15px]">{l.text}</p>
                    <p className="grid grid-rows-[1fr] text-[15px] max-sm:hidden leading-snug opacity-80 transition-[grid-template-rows,opacity] duration-500 ease-out-soft [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100">
                      <span className="overflow-hidden pt-2">{l.more}</span>
                    </p>
                  </div>
                  {/* Forma geométrica que entra al pasar el cursor */}
                  <svg
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -top-6 size-32 fill-paper/40 opacity-0 transition-all duration-700 ease-out-soft [@media(hover:none)]:opacity-60 group-hover:rotate-45 group-hover:opacity-100 rotate-[-30deg] scale-75 group-hover:scale-100"
                  >
                    {l.shape}
                  </svg>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
