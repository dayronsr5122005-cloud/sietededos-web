import { useEffect, useRef, useState } from 'react'
import { hasContact, visibleNav } from '../data/site'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { Logo } from './Logo'
import { ArrowUpRight, Close, Menu } from './Icons'
import { MotionToggle } from './MotionToggle'

type Props = { onHome: boolean }

const menuColors = ['bg-sky', 'bg-rose', 'bg-sun', 'bg-mint', 'bg-tangerine', 'bg-lavender']

export function Header({ onHome }: Props) {
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState<string>('inicio')
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Se esconde al bajar y reaparece al subir
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setHidden(y > last && y > 240)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Sección activa en la navegación
  useEffect(() => {
    if (!onHome) return
    const ids = visibleNav().map((n) => n.id)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [onHome])

  // Menú móvil: animación, Escape y bloqueo del scroll del fondo mientras está abierto
  useEffect(() => {
    const el = menuRef.current
    if (!el) return
    const reduce = prefersReducedMotion()
    if (open) {
      document.documentElement.style.overflow = 'hidden'
      gsap.set(el, { autoAlpha: 1 })
      if (!reduce) {
        gsap.fromTo(el.querySelectorAll('.menu-band'), { yPercent: -100 }, { yPercent: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' })
        gsap.fromTo(el.querySelectorAll('.menu-link'), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, delay: 0.15 })
      }
      el.querySelector<HTMLElement>('a')?.focus()
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }
    document.documentElement.style.overflow = ''
    gsap.to(el, { autoAlpha: 0, duration: reduce ? 0 : 0.3 })
  }, [open])

  const close = () => {
    document.documentElement.style.overflow = ''
    setOpen(false)
    toggleRef.current?.focus()
  }

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-paper"
      >
        Saltar al contenido
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-md transition-transform duration-500 ease-out-soft ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="mx-auto flex h-[var(--header-h)] max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
          <a href="#inicio" className="text-[30px] md:text-[34px]" data-cursor="big">
            <Logo />
          </a>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-5 whitespace-nowrap text-[16px] xl:gap-8">
              {visibleNav().map((n) => {
                const isActive = onHome && active === n.id
                return (
                  <li key={n.id}>
                    <a
                      href={`#${n.id}`}
                      aria-current={isActive ? 'location' : undefined}
                      className="relative py-2 font-medium after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:bg-ink after:transition-transform after:duration-500 after:ease-out-soft hover:after:scale-x-100 aria-[current]:font-bold aria-[current]:after:scale-x-100"
                    >
                      {n.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <MotionToggle className="hidden md:inline-flex" />
            {hasContact() && (
              <a
                href="#contacto"
                className="hidden min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-paper transition-colors hover:bg-ink/80 sm:inline-flex"
                data-cursor="big"
              >
                Contacto <ArrowUpRight />
              </a>
            )}
            <button
              ref={toggleRef}
              type="button"
              className="grid size-12 place-items-center rounded-full transition-colors hover:bg-ink/5 lg:hidden"
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-movil"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        className="invisible fixed inset-x-0 top-0 z-40 flex h-dvh flex-col overflow-y-auto bg-ink pt-[var(--header-h)] opacity-0 lg:hidden"
        inert={!open}
      >
        <nav aria-label="Menú móvil" className="flex flex-1 flex-col">
          {/* Cada enlace es su propia franja de color, todas del mismo alto */}
          <ul className="flex flex-1 flex-col">
            {[...visibleNav(), ...(hasContact() ? [{ id: 'contacto', label: 'Contacto' }] : [])].map((n, i) => (
              <li key={n.id} className={`menu-band flex min-h-16 flex-1 ${menuColors[i % menuColors.length]}`}>
                <a
                  href={`#${n.id}`}
                  onClick={close}
                  className="menu-link display flex w-full items-center justify-between gap-4 px-6 text-[clamp(32px,9.5vw,60px)]"
                >
                  <b>{n.label}</b>
                  <ArrowUpRight className="size-8 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Espacio abajo para la barra del navegador del móvil */}
        <div className="menu-link flex items-center px-6 pb-[calc(env(safe-area-inset-bottom)+84px)] pt-5">
          <MotionToggle className="inline-flex bg-paper" />
        </div>
      </div>
    </>
  )
}
