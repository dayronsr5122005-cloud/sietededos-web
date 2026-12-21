import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// En Netlify se usa base '/' (el panel vive en /admin/... con rutas profundas).
// En el resto, base './' para que funcione en cualquier subcarpeta o vista previa.
export default defineConfig({
  base: process.env.NETLIFY ? '/' : './',
  plugins: [react(), tailwindcss()],
  build: {
    assetsInlineLimit: 0,
    // Dos páginas: la web (index.html) y el panel de edición de Sanity (admin.html → /admin)
    rollupOptions: { input: { main: 'index.html', admin: 'admin.html' } },
  },
})
