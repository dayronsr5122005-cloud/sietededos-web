import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemas'

/** ID del proyecto de Sanity: se define en .env.production (VITE_SANITY_PROJECT_ID). */
export const projectId = (import.meta.env.VITE_SANITY_PROJECT_ID as string | undefined) ?? ''
export const dataset = (import.meta.env.VITE_SANITY_DATASET as string | undefined) || 'production'

export default defineConfig({
  name: 'sietededos',
  title: 'Siete de Dos · Panel',
  projectId: projectId || 'sin-configurar',
  dataset,
  basePath: '/admin',
  plugins: [
    structureTool({
      title: 'Contenido',
      structure: (S) =>
        S.list()
          .title('Contenido')
          .items([
            S.listItem().title('Ajustes de la web').id('ajustes').child(S.document().schemaType('ajustes').documentId('ajustes').title('Ajustes de la web')),
            S.divider(),
            S.documentTypeListItem('proyecto').title('Proyectos'),
            S.documentTypeListItem('noticia').title('Actualidad'),
            S.divider(),
            S.documentTypeListItem('propuesta').title('Propuestas recibidas'),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    // «Ajustes» es único: no se puede crear otro desde el botón «+»
    templates: (prev) => prev.filter((t) => !['ajustes', 'propuesta'].includes(t.schemaType)),
  },
  document: {
    actions: (prev, ctx) => (ctx.schemaType === 'ajustes' ? prev.filter((a) => !['delete', 'duplicate', 'unpublish'].includes(a.action ?? '')) : prev),
  },
})
