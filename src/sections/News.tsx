import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, MQ, prefersReducedMotion, useGsap } from '../lib/gsap'
import { categoryColor, news, type NewsCategory } from '../data/news'
import { Plus } from '../components/Icons'
import { Photo } from '../components/Photo'

const bg: Record<string, string> = {
  sky: 'bg-sky',
  sun: 'bg-sun',
  rose: 'bg-rose',
  mint: 'bg-mint',
  tangerine: 'bg-tangerine',
  lavender: 'bg-lavender',
}
const categories = Object.keys(categoryColor) as NewsCategory[]

export function News() {
  const root = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [filter, setFilter] = useState<NewsCategory | 'Todo'>('Todo')
  const [openId, setOpenId] = useState<string | null>(null)
  // Solo se ofrecen los tipos que tienen alguna publicación
  const used = categories.filter((c) => news.some((n) => n.category === c))
  const items = filter === 'Todo' ? news : news.filter((n) => n.category === filter)
  const hasSamples = items.some((n) => n.sample)

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      gsap.from(q('.news-head > *'), { y: 50, autoAlpha: 0, stagger: 0.08, scrollTrigger: { trigger: root.current, start: 'top 75%' } })
      gsap.from(q('.news-item'), { y: 60, autoAlpha: 0, stagger: 0.08, duration: 0.9, scrollTrigger: { trigger: list.current, start: 'top 85%' } })
    })
  })

  // Al filtrar, las entradas reaparecen escalonadas
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (prefersReducedMotion() || !list.current) return
    gsap.fromTo(list.current.children, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.5 })
  }, [filter])

  return (
    <section ref={root} id="actualidad" aria-labelledby="news-title" className="relative bg-bone py-24 max-md:py-14 md:py-36">
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <div className="news-head flex flex-wrap items-end justify-between gap-8 max-md:gap-3">
          <h2 id="news-title" className="display text-[clamp(48px,8vw,128px)] max-md:text-[44px]">
            <b>Actualidad</b>
          </h2>
          <p className="max-w-[34ch] text-[17px] leading-snug max-md:text-[15px]">
            Noticias, convocatorias, eventos, talleres, colaboraciones y novedades de los proyectos.
          </p>
        </div>

        {used.length > 1 && (
        <div className="news-head mt-10 flex flex-wrap gap-2 max-md:-mx-5 max-md:mt-6 max-md:flex-nowrap max-md:overflow-x-auto max-md:px-5 max-md:pb-1 max-md:[scrollbar-width:none]" role="group" aria-label="Filtrar por tipo">
          {(['Todo', ...used] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              aria-pressed={filter === c}
              className={`min-h-11 shrink-0 rounded-full border-2 border-ink px-4 text-[15px] font-semibold transition-colors hover:bg-ink hover:text-paper aria-pressed:bg-ink aria-pressed:text-paper`}
            >
              {c}
            </button>
          ))}
        </div>
        )}

        {hasSamples && <p className="mt-6 text-[14px] text-ink/60">Las entradas marcadas como «ejemplo» muestran el formato; aún no son publicaciones reales.</p>}

        <ul ref={list} className="mt-8 border-t-2 border-ink">
          {items.length === 0 && <li className="py-10 text-[18px]">Todavía no hay publicaciones de este tipo.</li>}
          {items.map((n, i) => {
            const open = openId === n.id
            const color = bg[categoryColor[n.category]]
            return (
              <li key={n.id} className="news-item border-b-2 border-ink">
                <article className="group grid gap-4 py-7 max-md:grid-cols-[1fr_auto] max-md:gap-x-3 max-md:gap-y-2 max-md:py-5 md:grid-cols-[180px_1fr_auto] md:gap-8 md:py-9">
                  <div className="flex items-center gap-3 max-md:col-span-2 md:flex-col md:items-start">
                    <span className={`rounded-full ${color} px-3 py-1 text-[13px] font-bold uppercase`}>{n.category}</span>
                    <span className="text-[14px] text-ink/60">{n.sample ? 'Ejemplo' : n.date}</span>
                  </div>
                  <div>
                    <h3 className={`font-bold leading-[1.02] tracking-[-0.035em] ${i === 0 && filter === 'Todo' ? 'text-[clamp(32px,4.4vw,60px)] max-md:text-[26px]' : 'text-[clamp(24px,2.6vw,36px)] max-md:text-[21px]'}`}>
                      {n.title}
                    </h3>
                    <p className={`mt-3 max-w-[60ch] text-[17px] leading-snug text-ink/80 max-md:text-[15px] ${open ? '' : 'max-md:hidden'}`}>{n.excerpt}</p>
                    <div
                      id={`news-${n.id}`}
                      className={`grid transition-[grid-template-rows] duration-500 ease-out-soft ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                      hidden={!open}
                    >
                      <div className="overflow-hidden">
                        {n.image && (
                          <Photo
                            img={n.image}
                            sizes="(min-width: 1024px) 640px, 90vw"
                            fallbackAlt=""
                            className="mt-5 aspect-[16/9] w-full max-w-[640px] rounded-[18px] border-2 border-ink"
                          />
                        )}
                        <p className="max-w-[60ch] pt-4 text-[17px] leading-relaxed">{n.body}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : n.id)}
                    aria-expanded={open}
                    aria-controls={`news-${n.id}`}
                    aria-label={`${open ? 'Cerrar' : 'Leer'}: ${n.title}`}
                    className={`grid size-14 place-items-center self-start rounded-full max-md:size-11 border-2 border-ink transition-all duration-500 hover:bg-ink hover:text-paper md:justify-self-end ${open ? 'rotate-45 bg-ink text-paper' : ''}`}
                  >
                    <Plus />
                  </button>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
