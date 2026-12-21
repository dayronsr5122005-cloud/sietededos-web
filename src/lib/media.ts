/** Imagen que llega del panel (Sanity). */
export type Img = { url: string; alt?: string; x?: number; y?: number }

/** Solo se aceptan imágenes servidas por el CDN de Sanity. */
export const isSafeImg = (i?: Img | null): i is Img => !!i && typeof i.url === 'string' && i.url.startsWith('https://cdn.sanity.io/')

/** URL de la imagen redimensionada por el CDN de Sanity (formato moderno y peso ajustado). */
export const imgSrc = (i: Img, w: number) => `${i.url}?w=${w}&fit=max&auto=format&q=80`

export const imgSrcSet = (i: Img, widths: number[]) => widths.map((w) => `${imgSrc(i, w)} ${w}w`).join(', ')

/** Encuadre según el punto de interés marcado en el panel. */
export const imgPos = (i: Img) => (i.x != null && i.y != null ? `${(i.x * 100).toFixed(1)}% ${(i.y * 100).toFixed(1)}%` : undefined)

/** Convierte un enlace de YouTube o Vimeo en la dirección para insertarlo. Devuelve '' si no se reconoce. */
export function videoEmbed(url?: string): string {
  if (!url) return ''
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id = ''
    if (host === 'youtu.be') id = u.pathname.slice(1)
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? ''
    }
    if (/^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const v = u.pathname.match(/(\d{6,12})/)?.[1]
      if (v) return `https://player.vimeo.com/video/${v}?dnt=1&playsinline=1`
    }
  } catch {
    /* enlace no válido */
  }
  return ''
}
