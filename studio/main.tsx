import { createRoot } from 'react-dom/client'
import { Studio } from 'sanity'
import config, { projectId } from './sanity.config'

const root = createRoot(document.getElementById('studio')!)

if (!projectId) {
  root.render(
    <p style={{ font: '18px/1.5 system-ui', padding: 40, maxWidth: 560 }}>
      El panel todavía no está conectado a Sanity. Falta definir <code>VITE_SANITY_PROJECT_ID</code> en <code>.env.production</code>.
    </p>,
  )
} else {
  root.render(<Studio config={config} />)
}
