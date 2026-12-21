import { useRef } from 'react'
import { gsap, MQ, useGsap } from '../lib/gsap'
import { projects, type Project } from '../data/projects'
import { projectHref } from '../lib/router'
import { ProjectArt } from '../components/ProjectArt'
import { MediaSlot } from '../components/MediaSlot'
import { Photo } from '../components/Photo'
import { videoEmbed } from '../lib/media'
import { Button } from '../components/Button'
import { ArrowLeft, ArrowRight } from '../components/Icons'

const bg: Record<string, string> = {
  sky: 'bg-sky',
  rose: 'bg-rose',
  sun: 'bg-sun',
  mint: 'bg-mint',
  tangerine: 'bg-tangerine',
  lavender: 'bg-lavender',
}

/** Título de la descripción: «La idea» por defecto; la última palabra en negrita */
function IdeaTitle({ text }: { text?: string }) {
  const words = (text || 'La idea').split(/\s+/)
  const last = words.pop()
  return (
    <h2 className="display text-[clamp(32px,3.6vw,52px)]">
      {words.length > 0 && `${words.join(' ')} `}
      <b>{last}</b>
    </h2>
  )
}

export function ProjectPage({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null)

  useGsap(
    root,
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(q('.pp-line > span'), { yPercent: 110, stagger: 0.08, duration: 1.1, ease: 'expo.out', delay: 0.35 })
        gsap.from(q('.pp-fade'), { y: 30, autoAlpha: 0, stagger: 0.08, delay: 0.6 })
        gsap.from(q('.pp-art'), { scale: 0.6, rotation: -40, autoAlpha: 0, duration: 1.4, ease: 'expo.out', delay: 0.4 })
        gsap.from(q('.pp-cover'), { scale: 0.85, rotation: -6, autoAlpha: 0, duration: 1.4, ease: 'expo.out', delay: 0.4 })
        gsap.to(q('.pp-cover'), { rotation: 4, yPercent: 8, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
        q('.pp-rise').forEach((el) => gsap.from(el, { y: 60, autoAlpha: 0, scrollTrigger: { trigger: el, start: 'top 88%' } }))
      })
      mm.add(MQ.desktop, () => {
        gsap.fromTo(q('.pp-art'), { rotation: 0 }, { rotation: 90, ease: 'none', immediateRender: false, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      })
      // Móvil: la cabecera es corta, así que la pintadera gira más mientras sale de pantalla
      mm.add(MQ.mobile, () => {
        gsap.fromTo(q('.pp-art'), { rotation: 0 }, { rotation: 180, ease: 'none', immediateRender: false, scrollTrigger: { trigger: q('header')[0], start: 'top top', end: 'bottom top', scrub: 0.4 } })
      })
    },
    [project.slug],
  )

  return (
    <article ref={root} aria-labelledby="pp-title">
      <header className={`relative overflow-hidden ${bg[project.color]} pb-16 pt-[calc(var(--header-h)+48px)] max-md:pb-10 max-md:pt-[calc(var(--header-h)+20px)] md:pb-24`}>
        <div className="mx-auto grid max-w-[1240px] items-end gap-10 px-5 max-lg:gap-8 md:px-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="@container min-w-0">
            <a href="#proyectos" className="pp-fade mb-10 max-md:mb-4 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">
              <ArrowLeft /> Todos los proyectos
            </a>
            <div className="pp-fade flex flex-wrap items-center gap-3">
              {project.status && <span className="rounded-full border-2 border-ink px-3 py-1 text-[13px] font-bold uppercase">{project.status}</span>}
              <span className="text-[15px] font-semibold uppercase">{project.kind}</span>
            </div>
            <h1
              id="pp-title"
              className="display mt-6 italic max-md:mt-4"
              // La palabra más larga cabe siempre en la columna (sin cortar la última letra)
              style={{ fontSize: `min(clamp(48px, 7vw, 116px), calc(100cqw / ${(Math.max(...project.title.split(' ').map((w) => w.length)) * 0.78 + 0.3).toFixed(2)}))` }}
            >
              {project.title.split(' ').map((w, i) => (
                <span key={`${w}-${i}`} className="pp-line block overflow-hidden pb-[0.04em] pr-[0.12em]">
                  <b className="block">{w}</b>
                </span>
              ))}
            </h1>
            <p className="pp-fade mt-6 max-md:mt-4 max-w-[34ch] text-[clamp(20px,1.8vw,26px)] leading-snug">{project.summary}</p>
          </div>
          {project.cover ? (
            <Photo
              img={project.cover}
              eager
              sizes="(min-width: 1024px) 460px, 80vw"
              fallbackAlt={project.title}
              className="pp-cover mx-auto aspect-[4/5] w-[min(80vw,460px)] rounded-[28px] border-2 border-ink"
            />
          ) : (
            <ProjectArt art={project.art} className="pp-art mx-auto w-[min(70vw,380px)] max-lg:absolute max-lg:right-5 max-lg:top-[calc(var(--header-h)+20px)] max-lg:w-16 md:max-lg:right-10 md:max-lg:top-[calc(var(--header-h)+48px)] md:max-lg:w-24" />
          )}
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-10 md:py-28">
        {project.sample && (
          <p className="pp-rise rounded-[18px] bg-bone p-5 text-[15px] leading-snug">
          Página de ejemplo: así se verá cada proyecto cuando se publique.
        </p>

        )}
        <div className={`${project.sample ? 'mt-16' : ''} grid gap-14 lg:grid-cols-[1.3fr_1fr]`}>
          <div className="pp-rise">
            {project.showIdeaTitle !== false && <IdeaTitle text={project.ideaTitle} />}
            <p className={`${project.showIdeaTitle !== false ? 'mt-6' : ''} max-w-[56ch] text-[clamp(18px,1.5vw,21px)] leading-relaxed`}>{project.intro}</p>
            {project.goals.length > 0 && (
              <>
                <h3 className="mt-12 text-[14px] font-bold uppercase">Qué queremos hacer</h3>
                <ul className="mt-4 grid gap-3">
                  {project.goals.map((g) => (
                    <li key={g} className="flex gap-4 border-t-2 border-ink pt-3 text-[18px] leading-snug">
                      <span aria-hidden="true" className="font-extrabold">✳</span>
                      {g}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <aside className="pp-rise">
            {project.disciplines.length > 0 && (
              <>
                <h3 className="text-[14px] font-bold uppercase">Disciplinas</h3>
                <ul className="mt-4 mb-10 flex flex-wrap gap-2">
                  {project.disciplines.map((d) => (
                    <li key={d} className={`rounded-full ${bg[project.color]} px-4 py-2 text-[16px] font-semibold`}>
                      {d}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="rounded-[22px] bg-ink p-7 text-paper">
              <p className="display text-[34px]">
                <b>¿Te sumas?</b>
              </p>
              <p className="mt-3 text-[17px] leading-snug text-paper/80">Si quieres participar o tienes algo que aportar a este proyecto, cuéntanoslo.</p>
              <Button href="#banco-de-ideas" variant="light" className="mt-6">
                Proponer una idea
              </Button>
            </div>
          </aside>
        </div>

        {project.sample ? (
          <div className="mt-24 grid gap-5 md:grid-cols-[2fr_1fr]">
            <MediaSlot className="pp-rise" kind="vídeo" label="Aquí irá el vídeo o la pieza principal del proyecto." />
            <div className="grid gap-5">
              <MediaSlot className="pp-rise" ratio="4 / 3" label="Fotografía del proceso." />
              <MediaSlot className="pp-rise" ratio="4 / 3" label="Fotografía del equipo o del encuentro." />
            </div>
          </div>
        ) : (
          <ProjectMedia project={project} />
        )}
      </div>

      <MoreProjects current={project} />
    </article>
  )
}

/** Vídeo y fotos subidos desde el panel. Si no hay nada, no se muestra el bloque. */
function ProjectMedia({ project }: { project: Project }) {
  const embed = videoEmbed(project.video)
  const photos = project.gallery ?? []
  if (!embed && photos.length === 0) return null
  return (
    <section aria-label="Imágenes y vídeo del proyecto" className="mt-24 grid gap-5">
      {embed && (
        // Sin animación ni carga diferida: en Safari de iPhone el vídeo se quedaba en negro
        <div className="isolate overflow-hidden rounded-[22px] border-2 border-ink bg-ink [transform:translateZ(0)]" style={{ aspectRatio: '16 / 9' }}>
          <iframe
            src={embed}
            title={`Vídeo: ${project.title}`}
            className="block size-full"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}
      {photos.length > 0 && (
        <ul className={`grid gap-5 ${photos.length === 1 ? '' : 'sm:grid-cols-2'} ${photos.length >= 3 ? 'lg:grid-cols-3' : ''}`}>
          {photos.map((img, i) => (
            <li key={img.url} className="pp-rise">
              <Photo
                img={img}
                sizes={photos.length === 1 ? '(min-width: 1240px) 1160px, 92vw' : '(min-width: 1024px) 40vw, (min-width: 640px) 46vw, 92vw'}
                fallbackAlt={`${project.title}: foto ${i + 1}`}
                className={`size-full rounded-[22px] border-2 border-ink ${photos.length === 1 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Navegación a otros proyectos, como tarjetas dentro de la página (no pegada al pie). */
function MoreProjects({ current }: { current: Project }) {
  const n = projects.length
  if (n < 2) return null
  const idx = Math.max(0, projects.findIndex((p) => p.slug === current.slug))
  const next = projects[(idx + 1) % n]
  const prev = projects[(idx - 1 + n) % n]
  const items: { p: Project; dir: 'prev' | 'next' }[] = n === 2 ? [{ p: next, dir: 'next' }] : [{ p: prev, dir: 'prev' }, { p: next, dir: 'next' }]

  return (
    <nav aria-label="Otros proyectos" className="mx-auto max-w-[1240px] px-5 pb-24 md:px-10 md:pb-32">
      <div className="flex items-end justify-between gap-4 border-t-2 border-ink pt-8">
        <h2 className="display text-[clamp(28px,3vw,44px)]">
          Más <b>proyectos</b>
        </h2>
        <a href="#proyectos" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline-offset-4 hover:underline">
          Ver todos <ArrowRight />
        </a>
      </div>
      <ul className={`mt-8 grid gap-5 ${items.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {items.map(({ p, dir }) => (
          <li key={dir}>
            <a
              href={projectHref(p.slug)}
              data-cursor="big"
              className={`group flex h-full min-h-56 flex-col justify-between gap-8 rounded-[26px] border-2 border-ink ${bg[p.color]} p-6 transition-[translate,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#101010] md:p-8`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-[13px] font-bold uppercase tracking-wide">{dir === 'prev' ? 'Anterior' : 'Siguiente'}</span>
                <span className={`grid size-12 place-items-center rounded-full bg-ink text-paper transition-transform duration-500 ${dir === 'prev' ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`}>
                  {dir === 'prev' ? <ArrowLeft /> : <ArrowRight />}
                </span>
              </div>
              <div className="flex items-end justify-between gap-5">
                <div className="min-w-0">
                  {p.kind && <p className="text-[14px] font-semibold uppercase">{p.kind}</p>}
                  <p className="display mt-2 text-[clamp(30px,3.4vw,52px)] italic break-words">
                    <b>{p.title}</b>
                  </p>
                </div>
                {p.cover ? (
                  <Photo img={p.cover} sizes="112px" fallbackAlt="" className="size-24 shrink-0 rounded-[16px] border-2 border-ink md:size-28" />
                ) : (
                  <ProjectArt art={p.art} className="size-16 shrink-0 sm:size-24 md:size-28" />
                )}
              </div>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
