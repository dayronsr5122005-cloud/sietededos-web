import type { ColorName } from './site'
import type { Img } from '../lib/media'

/**
 * Actualidad. Para publicar, añade una entrada al principio de la lista.
 * Las entradas con `sample: true` son de ejemplo y se marcan como tales en la web:
 * bórralas cuando haya publicaciones reales.
 */
export type NewsCategory = 'Noticias' | 'Convocatorias' | 'Eventos' | 'Talleres' | 'Colaboraciones' | 'Proyectos'

export type NewsItem = {
  id: string
  category: NewsCategory
  title: string
  excerpt: string
  body: string
  /** Fecha legible, p. ej. «12 marzo 2027». Vacía en los ejemplos. */
  date: string
  image?: Img
  sample?: boolean
}

export const categoryColor: Record<NewsCategory, ColorName> = {
  Noticias: 'sky',
  Convocatorias: 'sun',
  Eventos: 'rose',
  Talleres: 'mint',
  Colaboraciones: 'tangerine',
  Proyectos: 'lavender',
}

export const news: NewsItem[] = [
  {
    id: 'ejemplo-noticias',
    category: 'Noticias',
    title: 'Ejemplo de noticia',
    excerpt: 'Aquí aparecerá un resumen breve de la publicación.',
    body: 'Texto de ejemplo. Aquí irá el contenido completo de la publicación: fechas, lugar, cómo participar y los enlaces necesarios.',
    date: '',
    sample: true,
  },
  {
    id: 'ejemplo-convocatorias',
    category: 'Convocatorias',
    title: 'Ejemplo de convocatoria',
    excerpt: 'Aquí aparecerá un resumen breve de la publicación.',
    body: 'Texto de ejemplo. Aquí irá el contenido completo de la publicación: fechas, lugar, cómo participar y los enlaces necesarios.',
    date: '',
    sample: true,
  },
  {
    id: 'ejemplo-eventos',
    category: 'Eventos',
    title: 'Ejemplo de evento',
    excerpt: 'Aquí aparecerá un resumen breve de la publicación.',
    body: 'Texto de ejemplo. Aquí irá el contenido completo de la publicación: fechas, lugar, cómo participar y los enlaces necesarios.',
    date: '',
    sample: true,
  },
  {
    id: 'ejemplo-talleres',
    category: 'Talleres',
    title: 'Ejemplo de taller',
    excerpt: 'Aquí aparecerá un resumen breve de la publicación.',
    body: 'Texto de ejemplo. Aquí irá el contenido completo de la publicación: fechas, lugar, cómo participar y los enlaces necesarios.',
    date: '',
    sample: true,
  },
  {
    id: 'ejemplo-colaboraciones',
    category: 'Colaboraciones',
    title: 'Ejemplo de colaboración',
    excerpt: 'Aquí aparecerá un resumen breve de la publicación.',
    body: 'Texto de ejemplo. Aquí irá el contenido completo de la publicación: fechas, lugar, cómo participar y los enlaces necesarios.',
    date: '',
    sample: true,
  },
  {
    id: 'ejemplo-proyectos',
    category: 'Proyectos',
    title: 'Ejemplo de novedad de proyecto',
    excerpt: 'Aquí aparecerá un resumen breve de la publicación.',
    body: 'Texto de ejemplo. Aquí irá el contenido completo de la publicación: fechas, lugar, cómo participar y los enlaces necesarios.',
    date: '',
    sample: true,
  },
]
