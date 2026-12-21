type Props = { className?: string; as?: 'span' | 'p' }

/** Logotipo tipográfico «sietededos»: siete y dos en negrita, de en ligera. */
export function Logo({ className = '', as: Tag = 'span' }: Props) {
  return (
    <Tag className={`logo ${className}`} aria-label="Siete de Dos">
      <span aria-hidden="true">siete</span>
      <span aria-hidden="true" className="de">de</span>
      <span aria-hidden="true">dos</span>
    </Tag>
  )
}
