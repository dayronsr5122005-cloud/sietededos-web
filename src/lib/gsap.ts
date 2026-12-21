import { useLayoutEffect, type DependencyList, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motionReduced } from './motion'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ ease: 'power3.out', duration: 0.9 })

export { gsap, ScrollTrigger }

/**
 * Consultas de medios compartidas por todas las animaciones.
 * Tienen en cuenta el interruptor de animaciones de la web (lib/motion.ts):
 * si la persona elige otra cosa que su sistema, las consultas cambian en consecuencia.
 */
const ON = 'all'
const OFF = 'not all'
export const MQ = {
  get motion() {
    return motionReduced() ? OFF : ON
  },
  get reduced() {
    return motionReduced() ? ON : OFF
  },
  get desktop() {
    return motionReduced() ? OFF : '(min-width: 1024px)'
  },
  get mobile() {
    return motionReduced() ? OFF : '(max-width: 1023.98px)'
  },
  get finePointer() {
    return motionReduced() ? OFF : '(hover: hover) and (pointer: fine)'
  },
}

export const prefersReducedMotion = () => typeof window !== 'undefined' && motionReduced()

/**
 * Ejecuta animaciones GSAP dentro de un contexto ligado a un elemento.
 * Todo lo creado (tweens, ScrollTriggers, matchMedia) se limpia al desmontar.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (ctx: gsap.Context) => void | (() => void),
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    if (!scope.current) return
    const ctx = gsap.context((self) => setup(self), scope.current)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
