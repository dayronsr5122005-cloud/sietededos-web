import type { ReactNode, MouseEventHandler } from 'react'
import { ArrowUpRight } from './Icons'

type Common = {
  children: ReactNode
  variant?: 'solid' | 'outline' | 'light'
  icon?: ReactNode | null
  className?: string
}
type AsLink = Common & { href: string; onClick?: MouseEventHandler<HTMLAnchorElement>; type?: never }
type AsButton = Common & { href?: never; onClick?: MouseEventHandler<HTMLButtonElement>; type?: 'button' | 'submit' }

const styles = {
  solid: 'bg-ink text-paper hover:bg-ink/85',
  outline: 'border-2 border-ink text-ink hover:bg-ink hover:text-paper',
  light: 'bg-paper text-ink hover:bg-sun',
}

/** Botón píldora con flecha. Si recibe href es un enlace real; si no, un <button>. */
export function Button(props: AsLink | AsButton) {
  const { children, variant = 'solid', icon, className = '' } = props
  const cls = `group inline-flex min-h-12 items-center gap-3 rounded-full px-6 py-3 text-[17px] font-semibold tracking-tight transition-colors duration-300 ${styles[variant]} ${className}`
  const glyph =
    icon === null ? null : (
      <span className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
        {icon ?? <ArrowUpRight />}
      </span>
    )
  if (props.href !== undefined) {
    return (
      <a href={props.href} onClick={props.onClick} className={cls} data-cursor="big">
        {children}
        {glyph}
      </a>
    )
  }
  return (
    <button type={props.type ?? 'button'} onClick={props.onClick} className={cls} data-cursor="big">
      {children}
      {glyph}
    </button>
  )
}
