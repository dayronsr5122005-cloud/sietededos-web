import type { ColorName } from './site'
import type { Img } from '../lib/media'
import type { Pintadera } from '../components/ProjectArt'

/**
 * Proyectos de la portada y sus páginas individuales.
 * Ahora mismo son tarjetas de ejemplo con texto neutro («Proyecto 1»…), sin inventar nada.
 * Sustitúyelas por proyectos reales o desactiva la sección en `sections.ts`.
 */
export type Project = {
  slug: string
  title: string
  kind: string
  summary: string
  intro: string
  goals: string[]
  disciplines: string[]
  color: ColorName
  status: string
  /** Pintadera de la tarjeta */
  art: Pintadera
  /** Título de la descripción («La idea») y si se muestra */
  ideaTitle?: string
  showIdeaTitle?: boolean
  /** Imagen principal, fotos y vídeo (YouTube o Vimeo), desde el panel */
  cover?: Img
  gallery?: Img[]
  video?: string
  /** Tarjeta de ejemplo (texto neutro) */
  sample?: boolean
}

export const projects: Project[] = [
  {
    slug: 'ejemplo-1',
    title: 'Proyecto 1',
    kind: 'Tipo de proyecto',
    summary: 'Aquí irá una frase breve que resuma el proyecto.',
    intro:
      'Texto de ejemplo. Aquí se contará en qué consiste el proyecto, por qué nace y a quién va dirigido.',
    goals: ['Objetivo de ejemplo 1.', 'Objetivo de ejemplo 2.', 'Objetivo de ejemplo 3.'],
    disciplines: ['Disciplina 1', 'Disciplina 2'],
    color: 'sky',
    status: 'Ejemplo',
    sample: true,
    art: 'sol',
  },
  {
    slug: 'ejemplo-2',
    title: 'Proyecto 2',
    kind: 'Tipo de proyecto',
    summary: 'Aquí irá una frase breve que resuma el proyecto.',
    intro:
      'Texto de ejemplo. Aquí se contará en qué consiste el proyecto, por qué nace y a quién va dirigido.',
    goals: ['Objetivo de ejemplo 1.', 'Objetivo de ejemplo 2.', 'Objetivo de ejemplo 3.'],
    disciplines: ['Disciplina 1', 'Disciplina 2'],
    color: 'rose',
    status: 'Ejemplo',
    sample: true,
    art: 'triangulos',
  },
  {
    slug: 'ejemplo-3',
    title: 'Proyecto 3',
    kind: 'Tipo de proyecto',
    summary: 'Aquí irá una frase breve que resuma el proyecto.',
    intro:
      'Texto de ejemplo. Aquí se contará en qué consiste el proyecto, por qué nace y a quién va dirigido.',
    goals: ['Objetivo de ejemplo 1.', 'Objetivo de ejemplo 2.', 'Objetivo de ejemplo 3.'],
    disciplines: ['Disciplina 1', 'Disciplina 2'],
    color: 'sun',
    status: 'Ejemplo',
    sample: true,
    art: 'espiral',
  },
]

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug)
