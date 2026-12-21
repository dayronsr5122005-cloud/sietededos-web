import { useRef } from 'react'
import { gsap, MQ, ScrollTrigger, useGsap } from '../lib/gsap'

type Props = { words: string[]; className?: string; star?: string }

/**
 * Banda horizontal en movimiento continuo.
 * Acelera ligeramente con la velocidad del scroll.
 */
export function Marquee({ words, className = '', star = '✳' }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useGsap(root, () => {
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      const loop = gsap.to('.marquee-track', { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(self) {
          const boost = Math.min(Math.abs(self.getVelocity()) / 400, 4)
          gsap.to(loop, { timeScale: 1 + boost, duration: 0.3, overwrite: true })
          gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3, overwrite: false })
        },
      })
      return () => st.kill()
    })
  })

  const row = (
    <ul className="flex shrink-0 items-center">
      {words.map((w) => (
        <li key={w} className="flex items-center whitespace-nowrap">
          <span className="px-6 md:px-9">{w}</span>
          <span aria-hidden="true" className="text-[0.8em]">{star}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      <p className="sr-only">{words.join(', ')}</p>
      <div className="marquee-track" aria-hidden="true">
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  )
}
