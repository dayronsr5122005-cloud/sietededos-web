import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from './lib/gsap'
import { routeKey, useHashRoute, type Route } from './lib/router'
import { projectBySlug } from './data/projects'
import { Header } from './components/Header'
import { Cursor } from './components/Cursor'
import { Logo } from './components/Logo'
import { Footer } from './sections/Footer'
import { Home } from './pages/Home'
import { ProjectPage } from './pages/ProjectPage'
import { LegalPage } from './pages/LegalPage'

const TITLES: Record<string, string> = {
  'aviso-legal': 'Aviso legal',
  privacidad: 'Política de privacidad',
  cookies: 'Política de cookies',
}

function titleFor(r: Route) {
  const base = 'Siete de Dos'
  if (r.view === 'project') return `${projectBySlug(r.slug)?.title} · ${base}`
  if (r.view === 'legal') return `${TITLES[r.doc]} · ${base}`
  return `${base} · Asociación sociocultural en Fuerteventura`
}

/** Desplaza a la sección del hash (o arriba del todo) sin animación. */
function jumpTo(r: Route) {
  const id = r.view === 'home' ? r.section : null
  const el = id ? document.getElementById(id) : null
  if (el) el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

export default function App() {
  const route = useHashRoute()
  const [shown, setShown] = useState<Route>(route)
  const overlay = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const afterSwap = useRef<(() => void) | null>(null)

  // Al cargar con un ancla (p. ej. #actualidad), ir a esa sección una vez montada
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const t = setTimeout(() => {
      ScrollTrigger.refresh()
      if (route.view === 'home' && route.section) jumpTo(route)
    }, 60)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Enlaces a secciones de la misma página: desplazamiento suave sin recargar la vista
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]')
      const id = a?.getAttribute('href')?.slice(1)
      const target = id ? document.getElementById(id) : null
      if (!target || id === 'contenido') return
      e.preventDefault()
      history.pushState(null, '', `#${id}`)
      target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Transición entre páginas: bandas de color que cubren y descubren
  useEffect(() => {
    document.title = titleFor(route)
    if (routeKey(route) === routeKey(shown)) {
      setShown(route)
      return
    }
    if (busy.current) {
      setShown(route)
      return
    }
    const el = overlay.current!
    const bands = el.querySelectorAll('.pt-band')
    const reduce = prefersReducedMotion()

    if (reduce) {
      afterSwap.current = () => jumpTo(route)
      setShown(route)
      return
    }

    busy.current = true
    gsap.set(el, { visibility: 'visible' })
    gsap
      .timeline()
      .fromTo(bands, { yPercent: 100 }, { yPercent: 0, duration: 0.55, stagger: 0.07, ease: 'expo.inOut' })
      .fromTo(el.querySelector('.pt-logo'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, '-=0.25')
      .add(() => {
        afterSwap.current = () => {
          jumpTo(route)
          gsap
            .timeline({
              onComplete: () => {
                busy.current = false
                gsap.set(el, { visibility: 'hidden' })
              },
            })
            .to(el.querySelector('.pt-logo'), { autoAlpha: 0, duration: 0.2 })
            .to(bands, { yPercent: -100, duration: 0.6, stagger: 0.06, ease: 'expo.inOut' }, '<0.05')
        }
        setShown(route)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route])

  // Si la altura de la página cambia después (fotos que cargan, textos del panel, fuentes...),
  // recalcular las posiciones de las animaciones de scroll para que no se queden a medias.
  useEffect(() => {
    let last = document.documentElement.scrollHeight
    let t: ReturnType<typeof setTimeout> | undefined
    const ro = new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight
      if (Math.abs(h - last) < 2) return
      last = h
      clearTimeout(t)
      t = setTimeout(() => ScrollTrigger.refresh(), 200)
    })
    ro.observe(document.body)
    return () => {
      ro.disconnect()
      clearTimeout(t)
    }
  }, [])

  // Tras pintar la nueva página: recalcular ScrollTrigger y continuar la transición
  useLayoutEffect(() => {
    const fn = afterSwap.current
    if (!fn) return
    afterSwap.current = null
    ScrollTrigger.refresh()
    fn()
  }, [shown])

  const project = shown.view === 'project' ? projectBySlug(shown.slug) : undefined

  return (
    <>
      <Header onHome={shown.view === 'home'} />
      <main id="contenido" key={routeKey(shown)} tabIndex={-1} className="outline-none">
        {shown.view === 'home' && <Home />}
        {shown.view === 'project' && project && <ProjectPage project={project} />}
        {shown.view === 'legal' && <LegalPage doc={shown.doc} />}
      </main>
      <Footer />
      <Cursor />

      <div ref={overlay} className="pointer-events-none invisible fixed inset-0 z-[70] grid" aria-hidden="true">
        {['bg-rose', 'bg-sun', 'bg-sky'].map((c, i) => (
          <div key={c} className={`pt-band absolute inset-0 ${c}`} style={{ zIndex: i }} />
        ))}
        <p className="pt-logo relative z-10 m-auto text-[clamp(44px,8vw,110px)] opacity-0">
          <Logo />
        </p>
      </div>
    </>
  )
}
