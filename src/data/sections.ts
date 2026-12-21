/**
 * Secciones de la portada que se pueden mostrar u ocultar.
 *
 * Pon `false` para quitar una sección: desaparece de la portada, del menú y del pie,
 * y los botones que llevaban a ella apuntan a otra sección o se ocultan.
 * Cuando haya panel de edición (Sanity), estos interruptores se manejarán desde allí.
 *
 * La portada (inicio), el banco de ideas y el pie están siempre visibles.
 */
export const sections = {
  /** «¿Qué es Siete de Dos?», manifiesto, valores y mapa */
  asociacion: true,
  /** Líneas de trabajo */
  lineas: true,
  /** Baraja de proyectos y páginas de cada proyecto */
  proyectos: true,
  /** Banda «¿Tienes una idea?» */
  participa: true,
  /** Noticias, convocatorias, eventos… */
  actualidad: true,
}

export type SectionKey = keyof typeof sections

/** Relación entre el id de cada sección en la página y su interruptor. */
const byId: Record<string, SectionKey> = {
  asociacion: 'asociacion',
  lineas: 'lineas',
  proyectos: 'proyectos',
  participa: 'participa',
  actualidad: 'actualidad',
}

/** ¿Está visible la sección con este id? (las que no tienen interruptor, siempre) */
export const isSectionOn = (id: string) => {
  const key = byId[id]
  return key ? sections[key] : true
}
