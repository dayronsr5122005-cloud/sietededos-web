/**
 * Preferencia de animaciones.
 * - 'auto': sigue al sistema (prefers-reduced-motion). En Windows, «Efectos de animación»
 *   desactivado equivale a pedir movimiento reducido.
 * - 'full' / 'reduced': elección explícita de la persona desde el interruptor de la web.
 * La elección se guarda en este navegador.
 */
export type MotionPref = 'auto' | 'full' | 'reduced'

const KEY = 'sietededos:animaciones'
const SYSTEM_REDUCED = '(prefers-reduced-motion: reduce)'

export function getMotionPref(): MotionPref {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'full' || v === 'reduced' ? v : 'auto'
  } catch {
    return 'auto'
  }
}

export function setMotionPref(p: MotionPref) {
  try {
    if (p === 'auto') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, p)
  } catch {
    /* sin almacenamiento: vale solo para esta visita */
  }
  memo = p
  applyMotionClass()
  listeners.forEach((l) => l())
}

let memo: MotionPref | null = null
const listeners = new Set<() => void>()
export const onMotionChange = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const systemReduced = () => typeof window !== 'undefined' && window.matchMedia(SYSTEM_REDUCED).matches

/** ¿Hay que reducir el movimiento ahora mismo? */
export function motionReduced() {
  const p = memo ?? (memo = getMotionPref())
  if (p === 'full') return false
  if (p === 'reduced') return true
  return systemReduced()
}

/** Clase en <html> para que el CSS sepa si debe apagar transiciones. */
export function applyMotionClass() {
  const r = motionReduced()
  document.documentElement.classList.toggle('motion-reduced', r)
  document.documentElement.classList.toggle('motion-full', !r)
}
