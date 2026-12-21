import { imgPos, imgSrc, imgSrcSet, type Img } from '../lib/media'

type Props = { img: Img; sizes: string; className?: string; eager?: boolean; fallbackAlt?: string }

/** Foto subida desde el panel, recortada con su punto de interés. */
export function Photo({ img, sizes, className = '', eager = false, fallbackAlt = '' }: Props) {
  return (
    <img
      src={imgSrc(img, 1200)}
      srcSet={imgSrcSet(img, [400, 800, 1200, 1800])}
      sizes={sizes}
      alt={img.alt ?? fallbackAlt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`object-cover ${className}`}
      style={{ objectPosition: imgPos(img) }}
    />
  )
}
