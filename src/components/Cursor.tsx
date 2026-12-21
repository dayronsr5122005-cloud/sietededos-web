import { useEffect, useRef } from 'react'
import { gsap, MQ } from '../lib/gsap'

/** Punto que sigue al cursor y crece sobre enlaces y botones. Solo con ratón. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = dot.current
    if (!el || !window.matchMedia(MQ.finePointer).matches) return
    gsap.set(el, { opacity: 0 })
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      el.style.opacity = '1'
      x(e.clientX)
      y(e.clientY)
      const t = e.target as Element | null
      el.classList.toggle('is-big', !!t?.closest('a, button, [data-cursor="big"], summary, label'))
    }
    const leave = () => (el.style.opacity = '0')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <div ref={dot} className="cursor-dot" aria-hidden="true" />
}
