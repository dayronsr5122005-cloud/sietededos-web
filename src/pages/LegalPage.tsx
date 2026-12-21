import type { ReactNode } from 'react'
import type { LegalDoc } from '../lib/router'
import { site } from '../data/site'

/**
 * Textos legales base. Deben revisarse y completarse con los datos registrales
 * de la asociación (CIF, domicilio, número de registro) antes de publicar la web.
 */
const PENDIENTE = <mark className="rounded bg-sun px-1">pendiente de completar</mark>

/** Se construye al mostrar la página, con los datos ya cargados del panel. */
const getDocs = (): Record<LegalDoc, { title: string; color: string; body: ReactNode }> => ({
  'aviso-legal': {
    title: 'Aviso legal',
    color: 'bg-sky',
    body: (
      <>
        <h2>Titular de la web</h2>
        <p>
          Denominación: Asociación Siete de Dos. CIF: {site.cif || PENDIENTE}. Domicilio: {site.address || PENDIENTE}, {site.location}. Inscrita en el Registro de
          Asociaciones de Canarias con el número {site.registry || PENDIENTE}. Correo de contacto: {site.email || PENDIENTE}.
        </p>
        <h2>Objeto</h2>
        <p>
          Esta web informa sobre las actividades, proyectos y líneas de trabajo de Siete de Dos, una asociación sociocultural sin ánimo de lucro, y permite
          enviar propuestas culturales a través del banco de ideas.
        </p>
        <h2>Propiedad intelectual</h2>
        <p>
          Los textos, el diseño y los elementos gráficos de esta web pertenecen a Siete de Dos o a sus autores. Las obras y proyectos que se muestren
          mantienen la autoría de sus creadores. No se permite su reproducción con fines comerciales sin autorización.
        </p>
        <h2>Responsabilidad</h2>
        <p>
          Siete de Dos no se hace responsable del contenido de las webs externas enlazadas ni del uso que terceros hagan de la información publicada.
        </p>
      </>
    ),
  },
  privacidad: {
    title: 'Política de privacidad',
    color: 'bg-mint',
    body: (
      <>
        <h2>Responsable del tratamiento</h2>
        <p>
          Asociación Siete de Dos, CIF {site.cif || PENDIENTE}, con domicilio en {site.address || PENDIENTE}. Contacto: {site.email || PENDIENTE}.
        </p>
        <h2>Qué datos tratamos y para qué</h2>
        <p>
          A través del banco de ideas recogemos tu nombre, tu correo electrónico, la disciplina artística y la descripción de tu propuesta. Los usamos
          únicamente para estudiar la propuesta y responderte.
        </p>
        <h2>Base legal</h2>
        <p>Tu consentimiento, que das al marcar la casilla del formulario y que puedes retirar en cualquier momento.</p>
        <h2>Conservación</h2>
        <p>Conservamos los datos mientras la propuesta esté en estudio y, como máximo, dos años, salvo que nos pidas antes su supresión.</p>
        <h2>Destinatarios</h2>
        <p>No cedemos tus datos a terceros, salvo obligación legal. La web se aloja en Cloudflare, Inc. y las propuestas del formulario se guardan en Sanity (Sanity AS), donde también se gestiona el contenido de la web.</p>
        <h2>Tus derechos</h2>
        <p>
          Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a {site.email || PENDIENTE}. Si
          consideras que no se han atendido, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).
        </p>
      </>
    ),
  },
  cookies: {
    title: 'Política de cookies',
    color: 'bg-rose',
    body: (
      <>
        <h2>Qué usamos</h2>
        <p>
          Esta web no utiliza cookies de análisis, publicidad ni de terceros. Por eso no te mostramos un aviso de consentimiento.
        </p>
        <h2>Almacenamiento local</h2>
        <p>
          Si empiezas a escribir una propuesta en el banco de ideas, el borrador se guarda en el almacenamiento local de tu navegador para que no lo
          pierdas. No sale de tu dispositivo y puedes borrarlo vaciando los datos del sitio en tu navegador.
        </p>
        <h2>Cambios</h2>
        <p>
          Si en el futuro se añaden herramientas de análisis o contenidos de terceros (por ejemplo, vídeos incrustados), esta política se actualizará y se
          pedirá tu consentimiento cuando sea necesario.
        </p>
      </>
    ),
  },
})

export function LegalPage({ doc }: { doc: LegalDoc }) {
  const d = getDocs()[doc]
  return (
    <article aria-labelledby="legal-title">
      <header className={`${d.color} pb-14 pt-[calc(var(--header-h)+56px)]`}>
        <div className="mx-auto max-w-[900px] px-5 md:px-10">
          <h1 id="legal-title" className="display text-[clamp(48px,7vw,96px)]">
            <b>{d.title}</b>
          </h1>
        </div>
      </header>
      <div className="mx-auto max-w-[900px] px-5 py-16 text-[17px] leading-relaxed md:px-10 [&_h2]:mt-10 [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:tracking-tight [&_p]:mt-3 [&_p]:max-w-[68ch]">
        {d.body}
        <p className="!mt-14 text-[15px] text-ink/60">Texto base pendiente de revisión por la asociación.</p>
      </div>
    </article>
  )
}
