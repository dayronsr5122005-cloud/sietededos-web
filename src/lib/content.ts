/**
 * Contenido editable desde el panel (Sanity).
 *
 * Al arrancar, la web pide a Sanity los ajustes, los proyectos y las publicaciones,
 * y los vuelca sobre los datos locales (src/data). Si Sanity no está configurado,
 * tarda demasiado o una lista está vacía, se quedan los datos locales:
 * así, una sección activada pero sin contenido muestra los ejemplos neutros.
 */
import { projects, type Project } from '../data/projects'
import { news, type NewsItem, type NewsCategory } from '../data/news'
import { sections } from '../data/sections'
import { site, socials, type ColorName } from '../data/site'
import { OLD_ARTS, PINTADERAS, type Pintadera } from '../components/ProjectArt'
import { isSafeImg, videoEmbed, type Img } from './media'

const projectId = (import.meta.env.VITE_SANITY_PROJECT_ID as string | undefined)?.trim() ?? ''
const dataset = (import.meta.env.VITE_SANITY_DATASET as string | undefined)?.trim() || 'production'

const QUERY = `{
  "ajustes": *[_id == "ajustes"][0],
  "proyectos": *[_type == "proyecto" && defined(slug.current)] | order(orden asc, _createdAt asc){
    titulo, "slug": slug.current, tipo, estado, resumen, descripcion, objetivos, disciplinas, color, pintadera, forma, video, ideaTitulo, ideaMostrar,
    "portada": select(defined(portada.asset) => portada{ "url": asset->url, alt, "x": hotspot.x, "y": hotspot.y }),
    "galeria": galeria[defined(asset)]{ "url": asset->url, alt, "x": hotspot.x, "y": hotspot.y }
  },
  "noticias": *[_type == "noticia"] | order(fecha desc, _createdAt desc){
    _id, categoria, titulo, fecha, resumen, texto,
    "imagen": select(defined(imagen.asset) => imagen{ "url": asset->url, alt, "x": hotspot.x, "y": hotspot.y })
  }
}`

type Ajustes = {
  secciones?: Partial<Record<keyof typeof sections, boolean>>
  email?: string
  telefono?: string
  redes?: Partial<Record<'instagram' | 'tiktok' | 'youtube' | 'vimeo', string>>
  cif?: string
  domicilio?: string
  registro?: string
}
type Proyecto = {
  titulo: string
  slug: string
  tipo?: string
  estado?: string
  resumen?: string
  descripcion?: string
  objetivos?: string[]
  disciplinas?: string[]
  color?: ColorName
  pintadera?: string
  ideaTitulo?: string
  ideaMostrar?: boolean
  forma?: string
  video?: string
  portada?: Img | null
  galeria?: Img[] | null
}
type Noticia = { _id: string; categoria: NewsCategory; titulo: string; fecha?: string; resumen?: string; texto?: string; imagen?: Img | null }

const COLORS: ColorName[] = ['sky', 'rose', 'sun', 'mint', 'tangerine', 'lavender']
const ARTS = PINTADERAS.map((x) => x.value)
const pickArt = (v?: string) => (v && ARTS.includes(v as Pintadera) ? (v as Pintadera) : v ? OLD_ARTS[v] : undefined)

const fmtDate = (iso?: string) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const contentSourceReady = () => projectId !== ''

export async function loadContent(timeoutMs = 2500): Promise<void> {
  if (!projectId) return
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const url = `https://${projectId}.apicdn.sanity.io/v2025-02-19/data/query/${dataset}?query=${encodeURIComponent(QUERY)}`
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) return
    const { result } = (await res.json()) as { result: { ajustes: Ajustes | null; proyectos: Proyecto[]; noticias: Noticia[] } }
    apply(result)
  } catch {
    /* sin conexión o sin respuesta: se quedan los datos locales */
  } finally {
    clearTimeout(timer)
  }
}

function apply({ ajustes, proyectos, noticias }: { ajustes: Ajustes | null; proyectos: Proyecto[]; noticias: Noticia[] }) {
  if (ajustes) {
    const s = ajustes.secciones ?? {}
    for (const k of Object.keys(sections) as (keyof typeof sections)[]) if (typeof s[k] === 'boolean') sections[k] = s[k]!
    if (ajustes.email) site.email = ajustes.email
    if (ajustes.telefono) site.phone = ajustes.telefono
    if (ajustes.cif) site.cif = ajustes.cif
    if (ajustes.domicilio) site.address = ajustes.domicilio
    if (ajustes.registro) site.registry = ajustes.registro
    const redes = ajustes.redes ?? {}
    for (const so of socials) {
      const url = redes[so.label.toLowerCase() as keyof typeof redes]
      if (url && /^https:\/\//.test(url)) so.url = url
    }
  }

  if (proyectos?.length) {
    const list: Project[] = proyectos.map((p, i) => ({
      slug: p.slug,
      title: p.titulo,
      kind: p.tipo ?? '',
      summary: p.resumen ?? '',
      intro: p.descripcion ?? '',
      ideaTitle: p.ideaTitulo?.trim() || undefined,
      showIdeaTitle: p.ideaMostrar !== false,
      goals: p.objetivos ?? [],
      disciplines: p.disciplinas ?? [],
      color: p.color && COLORS.includes(p.color) ? p.color : COLORS[i % COLORS.length],
      status: p.estado ?? '',
      art: pickArt(p.pintadera) ?? pickArt(p.forma) ?? ARTS[i % ARTS.length],
      cover: isSafeImg(p.portada) ? p.portada : undefined,
      gallery: (p.galeria ?? []).filter(isSafeImg),
      video: videoEmbed(p.video) ? p.video : undefined,
    }))
    projects.splice(0, projects.length, ...list)
  }

  if (noticias?.length) {
    const list: NewsItem[] = noticias.map((n) => ({
      id: n._id,
      category: n.categoria,
      title: n.titulo,
      excerpt: n.resumen ?? '',
      body: n.texto ?? '',
      date: fmtDate(n.fecha),
      image: isSafeImg(n.imagen) ? n.imagen : undefined,
    }))
    news.splice(0, news.length, ...list)
  }
}
