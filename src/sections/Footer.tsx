import { useRef } from 'react'
import { gsap, MQ, useGsap } from '../lib/gsap'
import { marqueeWords, site, socials, visibleNav } from '../data/site'
import { Marquee } from '../components/Marquee'
import { Logo } from '../components/Logo'
import { ArrowUpRight } from '../components/Icons'

export function Footer() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      // Animaciones de una sola vez: siempre terminan en su sitio, aunque la página cambie de altura
      gsap.from(q('.foot-logo'), {
        yPercent: 45,
        autoAlpha: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.foot-logo')[0], start: 'top 98%', once: true },
      })
      gsap.from(q('.foot-col'), { y: 40, autoAlpha: 0, stagger: 0.08, scrollTrigger: { trigger: root.current, start: 'top 85%', once: true } })
    })
  })

  const linkCls = 'inline-flex min-h-9 items-center gap-1.5 font-medium underline-offset-4 hover:underline'

  return (
    <footer ref={root} id="contacto" aria-labelledby="footer-title" className="relative overflow-hidden bg-sun">
      <Marquee words={marqueeWords} className="bg-rose py-5 text-[clamp(22px,3vw,40px)] font-semibold uppercase tracking-[-0.02em]" />

      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-20 max-md:pt-12 md:px-10">
        <h2 id="footer-title" className="sr-only">
          Contacto y enlaces
        </h2>
        <div className="grid gap-12 max-sm:grid-cols-2 max-sm:gap-x-5 max-sm:gap-y-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="foot-col max-sm:col-span-2">
            <p className="display text-[clamp(30px,3vw,44px)] max-sm:text-[28px]">
              ¿Hablamos? <b className="block">Construyamos algo.</b>
            </p>
            <a
              href="#banco-de-ideas"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 max-sm:mt-4 text-[16px] font-semibold text-paper transition-colors hover:bg-ink/80"
              data-cursor="big"
            >
              Proponer una idea <ArrowUpRight />
            </a>
          </div>
          <nav className="foot-col" aria-label="Pie de página">
            <p className="mb-3 text-[13px] font-bold uppercase">Navegación</p>
            <ul className="text-[17px]">
              {visibleNav().map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className={linkCls}>
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#banco-de-ideas" className={linkCls}>
                  Banco de ideas
                </a>
              </li>
            </ul>
          </nav>
          <div className="foot-col max-sm:col-span-2 max-sm:row-start-3">
            <p className="mb-3 text-[13px] font-bold uppercase">Contacto</p>
            <address className="text-[17px] not-italic leading-relaxed">
              {site.location}
              {site.email && (
                <>
                  <br />
                  <a href={`mailto:${site.email}`} className={linkCls}>
                    {site.email}
                  </a>
                </>
              )}
              {site.phone && (
                <>
                  <br />
                  <a href={`tel:${site.phone.replace(/\s/g, '')}`} className={linkCls}>
                    {site.phone}
                  </a>
                </>
              )}
              {!site.email && (
                <>
                  <br />
                  Escríbenos desde el{' '}
                  <a href="#banco-de-ideas" className="font-semibold underline underline-offset-4">
                    banco de ideas
                  </a>
                  .
                </>
              )}
            </address>
          </div>
          <div className="foot-col">
            <p className="mb-3 text-[13px] font-bold uppercase">Redes</p>
            <ul className="text-[17px] max-sm:text-[16px]">
              {socials.map((s) => (
                <li key={s.label}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      {s.label} <ArrowUpRight className="size-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex min-h-9 items-center gap-2 whitespace-nowrap text-ink/55 max-sm:gap-1">
                      {s.label} <span className="text-[13px] max-sm:text-[11px]">· próximamente</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="foot-logo mt-20 max-md:mt-12 text-center text-[clamp(64px,19.5vw,300px)] leading-[0.82]" aria-hidden="true">
          <Logo />
        </p>

        <div className="mt-6 flex flex-col gap-4 border-t-2 border-ink pt-6 text-[15px] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Siete de Dos · Asociación sociocultural · Fuerteventura</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li>
              <a href="#aviso-legal" className={linkCls}>
                Aviso legal
              </a>
            </li>
            <li>
              <a href="#privacidad" className={linkCls}>
                Política de privacidad
              </a>
            </li>
            <li>
              <a href="#cookies" className={linkCls}>
                Política de cookies
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
