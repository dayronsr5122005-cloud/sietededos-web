# Siete de Dos · Web oficial

Web de la asociación sociocultural **Siete de Dos** (Fuerteventura).
React 19 + TypeScript + Tailwind CSS 4 + GSAP 3 (ScrollTrigger), compilada con Vite.

## Empezar

```bash
npm install
npm run dev       # desarrollo en http://localhost:5173
npm run build     # versión de producción en dist/
npm run preview   # sirve dist/ para probarla
```

`dist/` es una web estática: se puede subir tal cual a Netlify, Vercel, Cloudflare Pages, GitHub Pages o cualquier hosting.

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Mostrar u ocultar secciones (proyectos, actualidad…) | `src/data/sections.ts` |
| Correo, teléfono, redes sociales, menú, disciplinas, banda del pie | `src/data/site.ts` |
| Proyectos (tarjetas y páginas individuales) | `src/data/projects.ts` |
| Actualidad (noticias, convocatorias, eventos…) | `src/data/news.ts` |
| Textos legales (faltan CIF, domicilio y nº de registro) | `src/pages/LegalPage.tsx` |
| Colores y tipografía | `src/index.css` (`@theme`) |

- Las **redes** con la url vacía se muestran como «próximamente», sin enlace.
- El **correo** vacío no se muestra en ningún sitio.
- Los **proyectos** («Proyecto 1, 2, 3») y las entradas de **actualidad** («Ejemplo de noticia»…) son textos de ejemplo neutros. Sustitúyelos por contenido real o desactiva esas secciones en `src/data/sections.ts`. En las noticias reales quita `sample: true` y rellena `date`.
- Al ocultar una sección desaparece de la portada, del menú y del pie; los botones que llevaban a ella apuntan a otra sección.
- Para fotos o vídeos propios, sustituye los componentes `<MediaSlot>` (por ahora en las páginas de proyecto) por `<img>` o `<video>`.

## Panel de edición (Sanity)

El panel está en `/admin` (por ejemplo `https://sietededos-web.pages.dev/admin`). Desde ahí se edita sin tocar código:

- **Ajustes de la web**: mostrar u ocultar secciones (Asociación, Líneas, Proyectos, Participa, Actualidad), email, teléfono, redes sociales y datos legales (CIF, domicilio, registro).
- **Proyectos**: título, tipo, estado, resumen, descripción, objetivos, disciplinas, color, forma y orden.
- **Actualidad**: noticias, convocatorias y eventos con fecha.

Cómo funciona:

- El ID del proyecto de Sanity va en `.env.production` (`VITE_SANITY_PROJECT_ID`). Sin él la web usa los datos locales de `src/data/` y el panel muestra un aviso.
- La web lee el contenido al cargar (API pública, dataset `production`). Si no hay proyectos o noticias en el panel, se muestran los ejemplos neutros de `src/data/`.
- Los cambios publicados en el panel aparecen en la web en un minuto aproximadamente, sin volver a desplegar.
- En sanity.io/manage hay que añadir `https://sietededos-web.pages.dev` (y el dominio propio, si se usa) en **API → CORS origins** con "Allow credentials".

## Banco de ideas: envío de propuestas

**En Cloudflare Pages:** `.env.production` apunta el formulario a `/api/idea`, una función
(`functions/api/idea.ts`) que guarda cada propuesta en Sanity. Aparecen en el panel, en
*Propuestas recibidas*, y no son públicas (su ID empieza por `propuestas.`).
Necesita la variable secreta `SANITY_WRITE_TOKEN` en Cloudflare Pages (*Settings → Variables and Secrets*),
con un token de Sanity con permiso *Editor* (sanity.io/manage → API → Tokens).

## Publicación

Cloudflare Pages (plan gratuito, 500 compilaciones al mes): conectado al repositorio de GitHub,
compila con `npm run build` y publica `dist`. `public/_redirects` hace que `/admin/...` cargue el panel.

Sin backend:

El formulario valida los datos, guarda un borrador en el navegador y **no simula ningún envío**. Mientras no haya backend, avisa de que la propuesta no se ha enviado y ofrece copiarla.

Para conectarlo, crea un endpoint que acepte `POST` con JSON
(`{ name, email, discipline, description, origen, fecha }`) y compila con:

```bash
VITE_IDEAS_ENDPOINT=https://tu-endpoint npm run build
```

Opciones sencillas: Formspree/Getform/Basin, una función serverless (Netlify, Vercel, Cloudflare) que guarde y avise por correo, o un Google Apps Script que escriba en una hoja de cálculo. El código está en `src/lib/ideas.ts`. Recuerda indicar el proveedor en la política de privacidad.

## Navegación

Enrutado por hash, sin servidor: `#asociacion`, `#lineas`, `#proyectos`, `#banco-de-ideas` (y `#participa`, que lleva al mismo sitio), `#actualidad`, `#contacto` son secciones de la portada; `#proyecto-<slug>` abre una página de proyecto; `#aviso-legal`, `#privacidad` y `#cookies` las páginas legales. Entre páginas hay una transición de bandas de color.

## Animaciones

Todas viven en cada sección con `useGsap` (`src/lib/gsap.ts`), que limpia tweens y ScrollTriggers al desmontar.
- **Escritorio (≥1024 px):** la portada se fija un instante mientras las tarjetas 7/2 se separan; los proyectos se fijan y el scroll recorre la baraja (con ajuste a cada tarjeta).
- **Móvil y tablet:** nada se fija; las tarjetas se abren al pasar y la baraja se maneja con botones o deslizando.
- **`prefers-reduced-motion`:** sin animaciones de scroll; composición estática y navegación por botones.
- **Interruptor «Animaciones»** (cabecera y menú móvil): permite activarlas o reducirlas aunque el sistema diga otra cosa, y se recuerda en el navegador (`src/lib/motion.ts`). En Windows, si «Efectos de animación» está desactivado, el navegador pide movimiento reducido y la web arranca sin animaciones hasta que se active el interruptor.

Tipografía: Inter Tight (licencia OFL, incluida en `src/fonts/`).
