import { useAlternatives } from '../lib/useAlternatives'
import type { Product } from '../lib/score'

const GRADE_COLOR: Record<string, string> = { a: '#52c47d', b: '#9bd66f', c: '#f0d24a', d: '#f0a03a', e: '#ee6a52' }

export function Alternatives({ product, onOpenCode }: { product: Product; onOpenCode: (code: string) => void }) {
  const state = useAlternatives(product)
  if (state.status === 'error' || (state.status === 'done' && state.items.length === 0)) return null

  return (
    <section className="alts" aria-label="Betere alternatieven">
      <div className="sec">
        <span>Betere alternatieven</span>
        <span>zelfde soort product</span>
      </div>
      {state.status === 'loading' && <p className="alts-wait">Zoeken…</p>}
      {state.status === 'done' &&
        state.items.map((a) => (
          <button className="alt" key={a.code} onClick={() => onOpenCode(a.code)}>
            {a.img ? <img className="pimg" src={a.img} alt="" /> : <span className="pimg blank" />}
            <div className="t">
              <b>{a.name}</b>
              <small>{a.brand}</small>
            </div>
            <span className="grade" style={{ background: GRADE_COLOR[a.nutriscore] }} title={`Nutri-Score ${a.nutriscore.toUpperCase()}`}>
              {a.nutriscore.toUpperCase()}
            </span>
          </button>
        ))}
    </section>
  )
}
