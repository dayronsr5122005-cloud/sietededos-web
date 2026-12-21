/**
 * Cloudflare Pages Function: POST /api/idea
 *
 * Recibe una propuesta del Banco de ideas y la guarda en Sanity como documento
 * «propuesta». Aparece en el panel (/admin → Propuestas recibidas).
 *
 * El _id empieza por «propuestas.»: en Sanity, los documentos con un punto en el ID
 * no se pueden leer sin iniciar sesión, así que los correos no quedan públicos
 * aunque el resto del contenido sí lo sea.
 *
 * Necesita la variable secreta SANITY_WRITE_TOKEN en Cloudflare Pages
 * (Settings → Variables and Secrets), con un token de Sanity con permiso «Editor».
 */
type Env = { SANITY_WRITE_TOKEN?: string; SANITY_PROJECT_ID?: string; SANITY_DATASET?: string }
type Ctx = { request: Request; env: Env }

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export const onRequestPost = async ({ request, env }: Ctx) => {
  // Solo desde la propia web
  const origin = request.headers.get('Origin')
  if (origin && new URL(origin).host !== new URL(request.url).host) return json(403, { error: 'origin' })

  let data: Record<string, unknown>
  try {
    data = (await request.json()) as Record<string, unknown>
  } catch {
    return json(400, { error: 'json' })
  }
  // Campo trampa para bots: una persona nunca lo rellena
  if (str(data.web, 200)) return json(200, { ok: true })

  const nombre = str(data.name, 120)
  const correo = str(data.email, 200)
  const disciplina = str(data.discipline, 80)
  const descripcion = str(data.description, 5000)
  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || !disciplina || descripcion.length < 30) {
    return json(400, { error: 'datos' })
  }

  const token = env.SANITY_WRITE_TOKEN
  if (!token) return json(503, { error: 'sin-token' })
  const projectId = env.SANITY_PROJECT_ID || 'n3ibj2nk'
  const dataset = env.SANITY_DATASET || 'production'

  const res = await fetch(`https://${projectId}.api.sanity.io/v2025-02-19/data/mutate/${dataset}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      mutations: [
        {
          create: {
            _id: `propuestas.${crypto.randomUUID()}`,
            _type: 'propuesta',
            nombre,
            correo,
            disciplina,
            descripcion,
            fecha: new Date().toISOString(),
          },
        },
      ],
    }),
  })
  if (!res.ok) return json(502, { error: 'sanity' })
  return json(200, { ok: true })
}

export const onRequest = () => json(405, { error: 'method' })
