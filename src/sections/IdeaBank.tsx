import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { gsap, MQ, prefersReducedMotion, useGsap } from '../lib/gsap'
import { disciplines, palette, site } from '../data/site'
import { ideaAsText, isIdeasBackendReady, submitIdea, type Idea } from '../lib/ideas'
import { Button } from '../components/Button'
import { Plus } from '../components/Icons'

const DRAFT_KEY = 'sietededos:borrador-idea'
const empty: Idea = { name: '', email: '', discipline: '', description: '' }
type Status = 'idle' | 'sending' | 'sent' | 'not-configured' | 'error'

const steps = [
  { t: 'Nos la cuentas', d: 'Una idea, una colaboración o una iniciativa. Grande o pequeña.', c: 'bg-sky' },
  { t: 'La leemos', d: 'La revisamos en grupo y te respondemos.', c: 'bg-sun' },
  { t: 'La ponemos en marcha', d: 'Buscamos personas, recursos y espacio para hacerla realidad.', c: 'bg-rose' },
]

/** Formas geométricas: posición (%), tamaño, velocidad de scroll y giro. `m`: sitio propio en móvil, en los huecos que deja el texto. */
const shapes = [
  { k: 'circle', c: palette.teal, x: 91, y: 6, s: 130, sp: -120, r: 0, m: 'max-md:!left-auto max-md:-right-6 max-md:!top-[70px] max-md:!w-[84px]' },
  { k: 'half', c: palette.sun, x: 49, y: 5, s: 130, sp: 90, r: 120, m: 'max-md:!left-[56%] max-md:!top-[18px] max-md:!w-[62px]' },
  { k: 'tri', c: palette.tangerine, x: 47, y: 80, s: 100, sp: -120, r: -90, m: 'max-md:!left-[66%] max-md:!top-auto max-md:bottom-[44px] max-md:!w-[58px]' },
  { k: 'ring', c: palette.ink, x: 93, y: 84, s: 70, sp: 70, r: 0, m: 'max-md:!left-auto max-md:-right-3 max-md:!top-auto max-md:bottom-[34px] max-md:!w-[44px]' },
  { k: 'square', c: palette.lavender, x: -1, y: 52, s: 64, sp: -60, r: 180, m: 'max-md:!left-[22%] max-md:!top-auto max-md:bottom-[4px] max-md:!w-[32px]' },
] as const

function Shape({ k, c }: { k: (typeof shapes)[number]['k']; c: string }) {
  switch (k) {
    case 'circle':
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

const stackColors = ['bg-lavender', 'bg-tangerine', 'bg-sun', 'bg-rose']

function loadDraft(): Idea {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

export function IdeaBank() {
  const root = useRef<HTMLElement>(null)
  const formWrap = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [idea, setIdea] = useState<Idea>(loadDraft)
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof Idea | 'consent', string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [copied, setCopied] = useState(false)
  const uid = useId()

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
      gsap.from(q('.idea-title > span > span'), { yPercent: 130, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from(q('.bank-rise'), { y: 60, autoAlpha: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from(q('.stack-card'), { y: 140, rotation: (i: number) => (i % 2 ? 14 : -12), autoAlpha: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: q('.stack')[0], start: 'top 85%' } })
    })
  })

  // Animación de apertura del formulario
  useEffect(() => {
    if (!open || !formWrap.current) return
    const el = formWrap.current
    if (!prefersReducedMotion()) {
      gsap.fromTo(el, { y: 80, rotation: -4, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out' })
    }
    const first = el.querySelector<HTMLInputElement>('input')
    first?.focus({ preventScroll: true })
  }, [open])

  // Guarda el borrador en este navegador
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(idea))
    } catch {
      /* almacenamiento no disponible: no pasa nada */
    }
  }, [idea])

  const set = (k: keyof Idea) => (e: { target: { value: string } }) => {
    setIdea((i) => ({ ...i, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const validate = () => {
    const er: typeof errors = {}
    if (idea.name.trim().length < 2) er.name = 'Escribe tu nombre.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(idea.email.trim())) er.email = 'Escribe un correo electrónico válido.'
    if (!idea.discipline) er.discipline = 'Elige una disciplina.'
    if (idea.description.trim().length < 30) er.description = 'Cuéntanos un poco más (mínimo 30 caracteres).'
    if (!consent) er.consent = 'Necesitamos tu consentimiento para tratar los datos.'
    setErrors(er)
    return Object.keys(er).length === 0
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      formWrap.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    if (!isIdeasBackendReady()) {
      setStatus('not-configured')
      return
    }
    setStatus('sending')
    try {
      await submitIdea(idea)
      setStatus('sent')
      setIdea(empty)
      setConsent(false)
    } catch {
      setStatus('error')
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ideaAsText(idea))
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  const field = 'mt-2 block w-full rounded-[14px] border-2 border-ink bg-paper px-4 py-3 text-[16px] outline-none transition-shadow focus:shadow-[5px_5px_0_#101010] aria-[invalid=true]:border-tangerine'
  const label = 'text-[14px] font-bold uppercase tracking-wide'
  const err = (k: keyof typeof errors) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-[14px] font-semibold text-[#b2421a]">
        {errors[k]}
      </p>
    ) : null

  return (
    <section ref={root} id="banco-de-ideas" aria-labelledby="bank-title" className="relative isolate overflow-hidden bg-mint py-24 max-md:py-14 md:py-36">
      {/* Los enlaces antiguos a #participa siguen llegando aquí */}
      <span id="participa" className="absolute top-0" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {shapes.map((s, i) => (
          <svg
            key={i}
            viewBox="0 0 100 100"
            className={`shape absolute ${s.m}`}
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `clamp(${s.s * 0.45}px, ${s.s / 12}vw, ${s.s}px)` }}
          >
            <Shape k={s.k} c={s.c} />
          </svg>
        ))}
      </div>
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 max-md:gap-8 md:px-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <p className="bank-rise mb-5 inline-flex items-center gap-2 rounded-full bg-sun px-4 py-1.5 text-[14px] font-bold">
            <span className="size-2 rounded-full bg-ink" aria-hidden="true" /> Banco de ideas
          </p>
          <h2 id="bank-title" className="idea-title display text-[clamp(44px,6.4vw,96px)] !leading-[1.04] max-md:text-[44px]">
            {/* El margen de abajo deja sitio al rabillo del «¿», que baja de la línea */}
            <span className="-mb-[0.2em] block overflow-hidden pb-[0.24em]"><b className="block">¿Tienes</b></span>
            <span className="block overflow-hidden pb-[0.05em]"><b className="block">una idea?</b></span>
          </h2>
          <p className="bank-rise mt-6 max-w-[40ch] text-[clamp(18px,1.5vw,21px)] leading-snug max-md:mt-4 max-md:text-[16px]">
            Cuéntanosla: aquí guardamos las propuestas y colaboraciones que pueden ser el próximo proyecto de Siete de Dos.<span className="max-md:hidden"> No hace falta que esté terminada: una buena
            pregunta también es una idea.</span>
          </p>
          <ol className="bank-rise mt-10 grid gap-3 max-md:mt-6 max-md:gap-2">
            {steps.map((s, i) => (
              <li key={s.t} className="flex items-start gap-4">
                <span className={`grid size-11 shrink-0 place-items-center rounded-full ${s.c} text-[17px] font-extrabold max-md:size-9 max-md:text-[15px]`} aria-hidden="true">
                  {i + 1}
                </span>
                <p className="pt-1.5 text-[17px] leading-snug max-md:pt-1 max-md:text-[15px]">
                  <b>{s.t}.</b> {s.d}
                </p>
              </li>
            ))}
          </ol>
          {!open && (
            <div className="bank-rise mt-10 max-md:mt-6">
              <Button onClick={() => setOpen(true)} icon={<Plus className="size-5" />}>
                Proponer una idea
              </Button>
            </div>
          )}
        </div>

        <div className="relative">
          {!open ? (
            <div className="stack relative mx-auto grid aspect-[4/5] w-full max-w-[460px] place-items-center max-md:hidden" aria-hidden="true">
              {stackColors.map((c, i) => (
                <div
                  key={c}
                  className={`stack-card absolute inset-[8%] rounded-[26px] ${c} shadow-[0_20px_50px_-30px_rgba(16,16,16,.6)]`}
                  style={{ rotate: `${(i - 1.5) * 5}deg`, translate: `${(i - 1.5) * 10}px ${(1.5 - i) * 8}px` }}
                >
                  {i === stackColors.length - 1 && (
                    <div className="flex h-full flex-col justify-between p-8">
                      <p className="text-[14px] font-bold uppercase">Ficha de propuesta</p>
                      <div className="space-y-4">
                        {['Nombre', 'Disciplina', 'La idea'].map((t) => (
                          <div key={t}>
                            <p className="text-[13px] font-semibold uppercase opacity-60">{t}</p>
                            <div className="mt-2 h-[2px] bg-ink/60" />
                          </div>
                        ))}
                      </div>
                      <p className="display text-[44px]">
                        <b>¿La tuya?</b>
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div ref={formWrap} className="rounded-[28px] bg-sky p-6 shadow-[10px_10px_0_#101010] sm:p-10">
              {status === 'sent' ? (
                <div role="status" className="py-10">
                  <p className="display text-[48px]">
                    <b>¡Recibida!</b>
                  </p>
                  <p className="mt-4 text-[18px]">Gracias por sumar. Leeremos tu propuesta y te escribiremos al correo que nos has dejado.</p>
                  <Button className="mt-8" variant="outline" onClick={() => setStatus('idle')} icon={null}>
                    Enviar otra idea
                  </Button>
                </div>
              ) : (
                <form noValidate onSubmit={onSubmit} aria-labelledby={`${uid}-legend`}>
                  {/* Campo trampa para bots: oculto a las personas */}
                  <input type="text" name="web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
                  <p id={`${uid}-legend`} className="text-[14px] font-bold uppercase">
                    Ficha de propuesta
                  </p>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="idea-nombre" className={label}>
                        Nombre
                      </label>
                      <input
                        id="idea-nombre"
                        name="name"
                        autoComplete="name"
                        value={idea.name}
                        onChange={set('name')}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                        className={field}
                      />
                      {err('name')}
                    </div>
                    <div>
                      <label htmlFor="idea-correo" className={label}>
                        Correo electrónico
                      </label>
                      <input
                        id="idea-correo"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={idea.email}
                        onChange={set('email')}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? `${uid}-email-err` : undefined}
                        className={field}
                      />
                      {err('email')}
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="idea-disciplina" className={label}>
                        Disciplina artística
                      </label>
                      <select
                        id="idea-disciplina"
                        name="discipline"
                        value={idea.discipline}
                        onChange={set('discipline')}
                        aria-invalid={!!errors.discipline}
                        aria-describedby={errors.discipline ? `${uid}-discipline-err` : undefined}
                        className={`${field} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22><path d=%22m6 9 6 6 6-6%22 fill=%22none%22 stroke=%22%23101010%22 stroke-width=%222.5%22/></svg>')] bg-[length:22px] bg-[right_14px_center] bg-no-repeat pr-12`}
                      >
                        <option value="">Elige una</option>
                        {disciplines.map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                        <option>Varias disciplinas</option>
                      </select>
                      {err('discipline')}
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="idea-descripcion" className={label}>
                        Descripción de la propuesta
                      </label>
                      <textarea
                        id="idea-descripcion"
                        name="description"
                        rows={5}
                        value={idea.description}
                        onChange={set('description')}
                        aria-invalid={!!errors.description}
                        aria-describedby={`${uid}-desc-hint${errors.description ? ` ${uid}-description-err` : ''}`}
                        className={`${field} resize-y`}
                      />
                      <p id={`${uid}-desc-hint`} className="mt-1.5 text-[14px] opacity-70">
                        Qué quieres hacer, con quién y qué necesitarías.
                      </p>
                      {err('description')}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-snug">
                        <input
                          id="idea-consentimiento"
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => {
                            setConsent(e.target.checked)
                            setErrors((er) => ({ ...er, consent: undefined }))
                          }}
                          aria-invalid={!!errors.consent}
                          aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
                          className="mt-0.5 size-6 shrink-0 accent-ink"
                        />
                        <span>
                          He leído la{' '}
                          <a href="#privacidad" className="font-semibold underline underline-offset-2">
                            política de privacidad
                          </a>{' '}
                          y acepto que Siete de Dos trate mis datos para responder a esta propuesta.
                        </span>
                      </label>
                      {err('consent')}
                    </div>
                  </div>

                  {status === 'not-configured' && (
                    <div role="alert" className="mt-6 rounded-[16px] border-2 border-ink bg-sun p-5 text-[16px] leading-snug">
                      <p className="font-bold">Tu propuesta todavía no se ha enviado.</p>
                      <p className="mt-1">
                        El banco de ideas aún no está conectado a nuestro buzón. Tu texto sigue guardado en este navegador; puedes copiarlo para no perderlo
                        {site.email ? (
                          <>
                            {' '}y enviárnoslo a <a className="font-semibold underline" href={`mailto:${site.email}`}>{site.email}</a>
                          </>
                        ) : null}
                        .
                      </p>
                      <button type="button" onClick={copy} className="mt-3 min-h-11 rounded-full bg-ink px-5 text-[15px] font-semibold text-paper">
                        {copied ? 'Copiada ✓' : 'Copiar propuesta'}
                      </button>
                    </div>
                  )}
                  {status === 'error' && (
                    <p role="alert" className="mt-6 rounded-[16px] border-2 border-ink bg-rose p-5 font-semibold">
                      No hemos podido enviar la propuesta. Inténtalo de nuevo en unos minutos.
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Button type="submit">{status === 'sending' ? 'Enviando…' : 'Enviar propuesta'}</Button>
                    <button type="button" onClick={() => setOpen(false)} className="min-h-11 px-2 text-[15px] font-semibold underline underline-offset-4">
                      Cerrar
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
