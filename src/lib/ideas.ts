/**
 * Envío del formulario del Banco de ideas.
 *
 * En Netlify funciona solo (ver useNetlifyForms). Fuera de Netlify, para conectarlo basta con
 * definir la variable de entorno VITE_IDEAS_ENDPOINT al compilar, apuntando a
 * un servicio que acepte un POST con JSON, por ejemplo:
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

/**
 * Netlify Forms: si la web se compila en Netlify (netlify.toml define VITE_IDEAS_NETLIFY=true),
 * las propuestas se envían al formulario «banco-de-ideas» y aparecen en el panel de Netlify
 * (Forms), que puede avisar por correo. El formulario oculto que Netlify detecta está en index.html.
 */
export const useNetlifyForms = (import.meta.env.VITE_IDEAS_NETLIFY as string | undefined) === 'true'

export const isIdeasBackendReady = () => useNetlifyForms || ideasEndpoint.startsWith('https://')

export async function submitIdea(idea: Idea): Promise<void> {
  if (!isIdeasBackendReady()) throw new Error('not-configured')
  const res = useNetlifyForms
    ? await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ 'form-name': 'banco-de-ideas', ...idea }).toString(),
      })
    : await fetch(ideasEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...idea, origen: 'web-sietededos', fecha: new Date().toISOString() }),
      })
  if (!res.ok) throw new Error(`http-${res.status}`)
}

export const ideaAsText = (i: Idea) =>
  `Propuesta para Siete de Dos\n\nNombre: ${i.name}\nCorreo: ${i.email}\nDisciplina: ${i.discipline}\n\n${i.description}`
