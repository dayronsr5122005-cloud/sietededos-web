import { set, unset, useFormValue, type StringInputProps } from 'sanity'
import { OLD_ARTS, PINTADERAS, ProjectArt, type Pintadera } from '../src/components/ProjectArt'

/** Selector visual de pintaderas: muestra cada dibujo con su nombre. */
export function PintaderaInput(props: StringInputProps) {
  const { value, onChange, readOnly, path } = props
  // Si el proyecto aún tiene el dibujo antiguo, marcamos la pintadera que lo sustituye
  const legacy = useFormValue(['forma']) as string | undefined
  const current = value && !OLD_ARTS[value] ? value : (OLD_ARTS[value ?? ''] ?? (legacy ? OLD_ARTS[legacy] : undefined))
  return (
    <div role="radiogroup" aria-label={String(path.at(-1))} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 8 }}>
      {PINTADERAS.map((p) => {
        const on = current === p.value
        return (
          <button
            key={p.value}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={readOnly}
            onClick={() => onChange(on && value ? unset() : set(p.value as Pintadera))}
            style={{
              display: 'grid',
              justifyItems: 'center',
              gap: 4,
              padding: '10px 6px 8px',
              borderRadius: 10,
              border: on ? '2px solid #101010' : '1px solid rgba(128,128,128,.35)',
              background: on ? '#A4D3E9' : '#f4f1ea',
              color: '#101010',
              cursor: readOnly ? 'default' : 'pointer',
              font: 'inherit',
              fontSize: 13,
            }}
          >
            <span style={{ width: 56, height: 56, display: "block" }}><ProjectArt art={p.value} /></span>
            <span>{p.title}</span>
          </button>
        )
      })}
    </div>
  )
}
