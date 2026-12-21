import { isSectionOn } from './sections'

/**
 * Configuración general de la web.
 * Todo lo que la asociación tenga que completar o cambiar está aquí.
 */

export type ColorName = 'sky' | 'mint' | 'teal' | 'sun' | 'rose' | 'tangerine' | 'lavender' | 'ink'

export const palette: Record<ColorName, string> = {
  sky: '#A4D3E9',
  mint: '#B5EBCB',
  teal: '#31A58F',
  sun: '#FFF080',
  rose: '#F6B7D9',
  tangerine: '#E88C60',
  lavender: '#788DC4',
  ink: '#101010',
}

export const site = {
  name: 'Siete de Dos',
  tagline: 'La cultura no se consume. Se construye juntos.',
  location: 'Fuerteventura, Islas Canarias',
  /**
   * Correo de contacto. Déjalo vacío hasta tener uno real:
   * mientras esté vacío, la web no muestra ningún enlace de correo.
   */
  email: '',
  /** Teléfono opcional (vacío = no se muestra). */
  phone: '',
  /** Datos legales (aviso legal y privacidad). Vacíos = «pendiente de completar». */
  cif: '',
  address: '',
  registry: '',
}

/**
 * Redes sociales. Rellena `url` con el enlace real (https://...).
 * Las que tengan la url vacía se muestran como «próximamente», sin enlace.
 */
export const socials: { label: string; url: string }[] = [
  { label: 'Instagram', url: '' },
  { label: 'TikTok', url: '' },
  { label: 'YouTube', url: '' },
  { label: 'Vimeo', url: '' },
]

/** Navegación principal: cada entrada apunta a un ancla de la portada. */
export const nav = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'asociacion', label: 'La asociación' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'actualidad', label: 'Actualidad' },
  { id: 'participa', label: 'Participa' },
] as const

/** Navegación sin las secciones ocultas en `sections.ts`. */
export const visibleNav = (): { id: string; label: string }[] =>
  nav
    // «Participa» lleva al banco de ideas si la banda «¿Tienes una idea?» está oculta
    .map((n) => (n.id === 'participa' && !isSectionOn('participa') ? { ...n, id: 'banco-de-ideas' } : n))
    .filter((n) => isSectionOn(n.id))

export const disciplines = [
  'Artes plásticas',
  'Diseño gráfico',
  'Fotografía',
  'Audiovisual y cine',
  'Animación',
  'Ilustración',
  'Música',
  'Literatura',
  'Artes escénicas',
  'Nuevas formas de expresión',
]

export const marqueeWords = ['Cine', 'Fotografía', 'Diseño', 'Animación', 'Ilustración', 'Música', 'Artes escénicas', 'Y más']
