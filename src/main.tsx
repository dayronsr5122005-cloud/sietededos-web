import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyMotionClass, onMotionChange } from './lib/motion'
import { loadContent } from './lib/content'

applyMotionClass()

/** Vuelve a montar la web cuando cambia la preferencia de animaciones, para rehacer todas las animaciones. */
function Root() {
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const off = onMotionChange(() => setVersion((v) => v + 1))
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onSystem = () => {
      applyMotionClass()
      setVersion((v) => v + 1)
    }
    mq.addEventListener('change', onSystem)
    return () => {
      off()
      mq.removeEventListener('change', onSystem)
    }
  }, [])
  return <App key={version} />
}

// Primero el contenido del panel (con un tiempo máximo); luego se pinta la web.
loadContent().finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  ),
)
