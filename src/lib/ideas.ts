/**
 * Envío del formulario del Banco de ideas.
 *
 * En Cloudflare Pages, .env.production define VITE_IDEAS_ENDPOINT=/api/idea: la función
 * functions/api/idea.ts guarda cada propuesta en Sanity (panel → Propuestas recibidas).
 * También puede apuntar a otro servicio que acepte un POST con JSON, por ejemplo:
 *   - una función serverless propia (Netlify/Vercel/Cloudflare) que guarde la
 *     propuesta y avise por correo,
 *   - un servicio de formularios (Formspree, Getform, Basin…),
 *   - un Google Apps Script que la añada a una hoja de cálculo.
 *
 *   VITE_IDEAS_ENDPOINT=https://… npm run build
 *
 * Mientras no exista, el formulario valida los datos pero NO simula el envío:
 * informa de que aún no está conectado y ofrece copiar la propuesta.
 */
export type Idea = {
  name: string
  email: string
  discipline: string
  description: string
}

export const ideasEndpoint: string = (import.meta.env.VITE_IDEAS_ENDPOINT as string | undefined)?.trim() ?? ''

export const isIdeasBackendReady = () => ideasEndpoint.startsWith('https://') || ideasEndpoint.startsWith('/')

export async function submitIdea(idea: Idea): Promise<void> {
  if (!isIdeasBackendReady()) throw new Error('not-configured')
  const res = await fetch(ideasEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      ...idea,
      web: document.querySelector<HTMLInputElement>('input[name="web"]')?.value ?? '',
      origen: 'web-sietededos',
      fecha: new Date().toISOString(),
    }),
  })
  if (!res.ok) throw new Error(`http-${res.status}`)
}

export const ideaAsText = (i: Idea) =>
  `Propuesta para Siete de Dos\n\nNombre: ${i.name}\nCorreo: ${i.email}\nDisciplina: ${i.discipline}\n\n${i.description}`
