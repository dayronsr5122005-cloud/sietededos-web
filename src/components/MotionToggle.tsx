import { motionReduced, setMotionPref } from '../lib/motion'

/** Interruptor visible para activar o reducir las animaciones de la web. */
export function MotionToggle({ className = '' }: { className?: string }) {
  const on = !motionReduced()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setMotionPref(on ? 'reduced' : 'full')}
      className={`min-h-11 items-center gap-2.5 rounded-full border-2 border-ink px-4 text-[14px] font-semibold transition-colors hover:bg-ink/5 ${className}`}
      title={on ? 'Reducir animaciones' : 'Activar animaciones'}
    >
      <span className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-teal' : 'bg-ink/25'}`} aria-hidden="true">
        <span className={`absolute top-0.5 size-4 rounded-full bg-paper shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      <span className="lg:max-xl:sr-only">Animaciones</span>
    </button>
  )
}
