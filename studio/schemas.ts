import { defineArrayMember, defineField, defineType } from 'sanity'
import { PINTADERAS } from '../src/components/ProjectArt'
import { PintaderaInput } from './PintaderaInput'

/** Opciones compartidas con la web */
const colores = [
  { title: 'Azul cielo', value: 'sky' },
  { title: 'Rosa', value: 'rose' },
  { title: 'Amarillo', value: 'sun' },
  { title: 'Verde menta', value: 'mint' },
  { title: 'Naranja', value: 'tangerine' },
  { title: 'Lavanda', value: 'lavender' },
]
const disciplinas = [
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
const categorias = ['Noticias', 'Convocatorias', 'Eventos', 'Talleres', 'Colaboraciones', 'Proyectos']

const seccion = (name: string, title: string, description: string) =>
  defineField({ name, title, description, type: 'boolean', initialValue: true })

export const ajustes = defineType({
  name: 'ajustes',
  title: 'Ajustes de la web',
  type: 'document',
  groups: [
    { name: 'secciones', title: 'Secciones', default: true },
    { name: 'contacto', title: 'Contacto y redes' },
    { name: 'legal', title: 'Datos legales' },
  ],
  fields: [
    defineField({
      name: 'secciones',
      title: 'Secciones visibles',
      description: 'Desmarca una sección para quitarla de la web, del menú y del pie. La portada, el banco de ideas y el pie siempre se ven.',
      type: 'object',
      group: 'secciones',
      options: { columns: 1 },
      fields: [
        seccion('asociacion', 'La asociación', '«¿Qué es Siete de Dos?», manifiesto, valores y mapa'),
        seccion('lineas', 'Líneas de trabajo', 'Los cuatro bloques de colores'),
        seccion('proyectos', 'Proyectos', 'La baraja de proyectos y sus páginas'),
        seccion('participa', '¿Tienes una idea?', 'La banda verde con el botón Participa'),
        seccion('actualidad', 'Actualidad', 'Noticias, convocatorias, eventos…'),
      ],
    }),
    defineField({ name: 'email', title: 'Correo de contacto', type: 'string', group: 'contacto', validation: (r) => r.email() }),
    defineField({ name: 'telefono', title: 'Teléfono', type: 'string', group: 'contacto' }),
    defineField({
      name: 'redes',
      title: 'Redes sociales',
      description: 'Pega el enlace completo (https://…). Las que dejes vacías aparecen como «próximamente».',
      type: 'object',
      group: 'contacto',
      fields: ['instagram', 'tiktok', 'youtube', 'vimeo'].map((n) =>
        defineField({ name: n, title: n === 'tiktok' ? 'TikTok' : n === 'youtube' ? 'YouTube' : n[0].toUpperCase() + n.slice(1), type: 'url' }),
      ),
    }),
    defineField({ name: 'cif', title: 'CIF', type: 'string', group: 'legal' }),
    defineField({ name: 'domicilio', title: 'Domicilio social', type: 'string', group: 'legal' }),
    defineField({ name: 'registro', title: 'Nº de inscripción en el Registro de Asociaciones de Canarias', type: 'string', group: 'legal' }),
  ],
  preview: { prepare: () => ({ title: 'Ajustes de la web' }) },
})

/** Imagen con texto alternativo (para lectores de pantalla) y punto de interés para recortar bien. */
const imagen = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: { hotspot: true },
    fields: [defineField({ name: 'alt', title: 'Qué se ve en la imagen', description: 'Una frase corta. La leen los lectores de pantalla.', type: 'string' })],
  })

export const proyecto = defineType({
  name: 'proyecto',
  title: 'Proyecto',
  type: 'document',
  fields: [
    defineField({ name: 'titulo', title: 'Título', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Dirección de la página',
      description: 'Pulsa «Generate» para crearla a partir del título.',
      type: 'slug',
      options: { source: 'titulo', maxLength: 60 },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'tipo', title: 'Tipo de proyecto', description: 'Ej.: Festival y encuentro audiovisual', type: 'string' }),
    defineField({ name: 'estado', title: 'Estado', type: 'string', options: { list: ['En preparación', 'En marcha', 'Próximamente', 'Realizado'] }, initialValue: 'En preparación' }),
    defineField({ name: 'resumen', title: 'Frase corta', description: 'Sale en la tarjeta. Una o dos líneas.', type: 'string', validation: (r) => r.max(140) }),
    defineField({
      name: 'ideaMostrar',
      title: 'Mostrar el título «La idea»',
      description: 'Desactívalo si prefieres que la descripción salga sin título.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'ideaTitulo',
      title: 'Título de la descripción',
      description: 'Por defecto «La idea». La última palabra sale en negrita.',
      type: 'string',
      placeholder: 'La idea',
      hidden: ({ parent }) => parent?.ideaMostrar === false,
      validation: (r) => r.max(40),
    }),
    defineField({ name: 'descripcion', title: 'Descripción', type: 'text', rows: 5 }),
    defineField({ name: 'objetivos', title: 'Qué queremos hacer', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'disciplinas', title: 'Disciplinas', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: disciplinas } }),
    defineField({ name: 'color', title: 'Color de la tarjeta', type: 'string', options: { list: colores, layout: 'radio', direction: 'horizontal' }, initialValue: 'sky' }),
    defineField({
      name: 'pintadera',
      title: 'Pintadera de la tarjeta',
      description: 'Sello geométrico inspirado en las pintaderas canarias. Sale en la tarjeta y en la página del proyecto si no hay imagen principal.',
      type: 'string',
      options: { list: PINTADERAS },
      components: { input: PintaderaInput },
    }),
    // Campo antiguo («Dibujo de la tarjeta»): se oculta y la web lo traduce a una pintadera
    defineField({ name: 'forma', title: 'Dibujo antiguo', type: 'string', hidden: true }),
    imagen('portada', 'Imagen principal', 'Sale en la tarjeta del proyecto y arriba en su página. Sustituye al dibujo.'),
    defineField({
      name: 'galeria',
      title: 'Fotos del proyecto',
      description: 'Salen al final de la página del proyecto. Puedes arrastrar varias a la vez.',
      type: 'array',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Qué se ve en la imagen', type: 'string' })] })],
      options: { layout: 'grid' },
    }),
    defineField({
      name: 'video',
      title: 'Vídeo',
      description: 'Pega el enlace de YouTube o Vimeo.',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['https'] }).custom((v) => (!v || /youtu\.?be|vimeo\.com/.test(v) ? true : 'Tiene que ser un enlace de YouTube o Vimeo')),
    }),
    defineField({ name: 'orden', title: 'Orden', description: 'Los números más bajos salen primero.', type: 'number', initialValue: 10 }),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'titulo', subtitle: 'tipo', media: 'portada' } },
})

export const noticia = defineType({
  name: 'noticia',
  title: 'Publicación',
  type: 'document',
  fields: [
    defineField({ name: 'categoria', title: 'Tipo', type: 'string', options: { list: categorias, layout: 'radio', direction: 'horizontal' }, validation: (r) => r.required() }),
    defineField({ name: 'titulo', title: 'Título', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'fecha', title: 'Fecha', type: 'date', options: { dateFormat: 'DD/MM/YYYY' } }),
    defineField({ name: 'resumen', title: 'Resumen', type: 'string', validation: (r) => r.max(180) }),
    defineField({ name: 'texto', title: 'Texto completo', type: 'text', rows: 6 }),
    imagen('imagen', 'Imagen', 'Opcional. Sale junto a la publicación.'),
  ],
  orderings: [{ title: 'Fecha', name: 'fecha', by: [{ field: 'fecha', direction: 'desc' }] }],
  preview: { select: { title: 'titulo', subtitle: 'categoria', media: 'imagen' } },
})

/** Propuestas del Banco de ideas (las crea la web; solo lectura en el panel) */
export const propuesta = defineType({
  name: 'propuesta',
  title: 'Propuesta',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'nombre', title: 'Nombre', type: 'string' }),
    defineField({ name: 'correo', title: 'Correo', type: 'string' }),
    defineField({ name: 'disciplina', title: 'Disciplina', type: 'string' }),
    defineField({ name: 'descripcion', title: 'Propuesta', type: 'text', rows: 8 }),
    defineField({ name: 'fecha', title: 'Recibida', type: 'datetime' }),
  ],
  orderings: [{ title: 'Más recientes', name: 'fecha', by: [{ field: 'fecha', direction: 'desc' }] }],
  preview: { select: { title: 'nombre', subtitle: 'disciplina', fecha: 'fecha' } },
})

export const schemaTypes = [ajustes, proyecto, noticia, propuesta]
