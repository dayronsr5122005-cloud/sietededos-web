import type { ColorName } from './site'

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
  art: 'lens' | 'layers' | 'grid' | 'archive'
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
    art: 'lens',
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
    art: 'layers',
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
    art: 'grid',
  },
]

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug)
