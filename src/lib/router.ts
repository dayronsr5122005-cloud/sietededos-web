import { useEffect, useState } from 'react'
import { projectBySlug } from '../data/projects'
import { sections } from '../data/sections'

/**
 * Enrutado por hash (#nombre), sin servidor:
 *   #lineas, #proyectos…        → portada, desplazada a esa sección
 *   #proyecto-mirafondo         → página individual de proyecto
 *   #aviso-legal, #privacidad, #cookies → páginas legales
 */
export type LegalDoc = 'aviso-legal' | 'privacidad' | 'cookies'
export type Route =
  | { view: 'home'; section: string | null }
  | { view: 'project'; slug: string }
  | { view: 'legal'; doc: LegalDoc }

const LEGAL: LegalDoc[] = ['aviso-legal', 'privacidad', 'cookies']

export function parseHash(hash: string): Route {
  const name = decodeURIComponent(hash.replace(/^#/, ''))
  if (sections.proyectos && name.startsWith('proyecto-')) {
    const slug = name.slice('proyecto-'.length)
    if (projectBySlug(slug)) return { view: 'project', slug }
  }
  if ((LEGAL as string[]).includes(name)) return { view: 'legal', doc: name as LegalDoc }
  return { view: 'home', section: name || null }
}

/** Clave de «página»: si cambia, hay transición entre páginas. */
export const routeKey = (r: Route) =>
  r.view === 'home' ? 'home' : r.view === 'project' ? `proyecto-${r.slug}` : r.doc

export const projectHref = (slug: string) => `#proyecto-${slug}`

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

/** Lleva a una sección de la portada (también desde otras páginas). */
export function goToSection(id: string) {
  if (window.location.hash === `#${id}`) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    window.location.hash = id
  }
}
