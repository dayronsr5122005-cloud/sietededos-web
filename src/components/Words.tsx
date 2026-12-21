import { Fragment } from 'react'

type Part = string | { b: string }
type Props = { parts: Part[]; className?: string }

/**
 * Divide un texto en palabras (<span class="w">) para revelarlas una a una.
 * `{ b: '...' }` marca un tramo en negrita. El texto sigue siendo legible para lectores de pantalla.
 */
export function Words({ parts, className = '' }: Props) {
  return (
    <span className={className}>
      {parts.map((p, i) => {
        const bold = typeof p !== 'string'
        const words = (bold ? p.b : p).split(/(\s+)/)
        return (
          <Fragment key={i}>
            {i > 0 ? ' ' : null}
            {words.map((w, j) =>
              /^\s+$/.test(w) || w === '' ? (
                w
              ) : (
                <span key={j} className={`w inline-block ${bold ? 'font-extrabold' : ''}`}>
                  {w}
                </span>
              ),
            )}
          </Fragment>
        )
      })}
    </span>
  )
}
