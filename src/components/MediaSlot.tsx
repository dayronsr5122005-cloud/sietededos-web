type Props = { label: string; ratio?: string; className?: string; kind?: 'foto' | 'vídeo' }

/**
 * Espacio reservado para fotografías o vídeos propios de la asociación.
 * Sustituir por <img>/<video> cuando haya material real.
 */
export function MediaSlot({ label, ratio = '16 / 9', className = '', kind = 'foto' }: Props) {
  return (
    <figure
      className={`media-slot relative grid place-items-center overflow-hidden rounded-[22px] border-2 border-dashed border-ink/25 bg-paper/50 ${className}`}
      style={{ aspectRatio: ratio }}
    >
      <figcaption className="px-6 text-center text-[15px] text-ink/60">
        <span className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-ink/50">
          Espacio para {kind}
        </span>
        {label}
      </figcaption>
    </figure>
  )
}
