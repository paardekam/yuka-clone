import { Icon, type IconName } from '../components/Icon'
import { useState } from 'react'
import { Alternatives } from '../components/Alternatives'
import { Meter } from '../components/Meter'
import { shareProduct } from '../lib/share'
import { barColor, computeScore, isEstimated, negatives, type Product } from '../lib/score'

const nl = (n: number | null, d = 1) =>
  n === null ? '–' : n.toLocaleString('nl-NL', { maximumFractionDigits: d })

const ICONS: Record<string, IconName> = { sugar: 'cube', satFat: 'drop', salt: 'salt' }

interface Props {
  product: Product | null
  onBack: () => void
  onOpenCode: (code: string) => void
  favorite: boolean
  onToggleFavorite: (code: string) => void
}

export function ProductScreen({ product, onBack, onOpenCode, favorite, onToggleFavorite }: Props) {
  const [note, setNote] = useState('')

  if (!product) {
    return (
      <div className="screen">
        <div className="top">
          <b>Product</b>
        </div>
        <p className="empty">Nog geen product. Scan een streepjescode of kies er een uit je geschiedenis.</p>
      </div>
    )
  }

  const score = computeScore(product)
  const rows = negatives(product)
  const worst = rows[0]
  const hasData = rows.some((r) => r.value !== null)
  const quiet = worst.ratio < 0.2
  const plus = [
    product.fibre ? `Vezels ${nl(product.fibre)} g` : null,
    product.protein !== null && product.protein >= 3 ? `Eiwit ${nl(product.protein)} g` : null,
  ].filter(Boolean)

  const fmt = (key: string, v: number | null) => `${nl(v, key === 'salt' ? 2 : 1)} g`

  return (
    <div className="screen rs" key={product.code}>
      <div className="top">
        <button className="back" onClick={onBack}>
          <Icon name="chev" size={22} />
          Terug
        </button>
        <div className="tools">
          <span className="qty">{product.qty}</span>
          <button
            className="iconbtn"
            aria-pressed={favorite}
            aria-label={favorite ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten'}
            onClick={() => onToggleFavorite(product.code)}
          >
            <Icon name="heart" size={22} filled={favorite} />
          </button>
          <button
            className="iconbtn"
            aria-label="Deel dit product"
            onClick={async () => {
              const r = await shareProduct(product)
              setNote(r === 'copied' ? 'Gekopieerd naar je klembord' : r === 'failed' ? 'Delen lukt hier niet' : '')
              if (r !== 'shared') setTimeout(() => setNote(''), 2500)
            }}
          >
            <Icon name="share" size={22} />
          </button>
        </div>
      </div>
      {note && (
        <p className="toast" role="status">
          {note}
        </p>
      )}

      <div className="prow">
        {product.img ? <img className="pimg" src={product.img} alt="" /> : <span className="pimg blank" />}
        <div>
          <b>{product.name}</b>
          <small>{product.brand}</small>
        </div>
      </div>

      {score !== null ? (
        <Meter score={score} />
      ) : (
        <p className="noscore">Voor dit product is te weinig bekend om een score te berekenen.</p>
      )}

      {score !== null && isEstimated(product) && (
        <p className="estimate">Geschat uit de voedingswaarden, want er is geen Nutri-Score bekend.</p>
      )}

      {score !== null && hasData && (
        <div className="verdict">
          <Icon name="info" size={17} />
          <span>
            {quiet ? (
              'Geen opvallende negatieve punten per 100 g.'
            ) : (
              <>
                Drukt de score het meest: <b>{worst.label.toLowerCase()}</b>, {fmt(worst.key, worst.value)} per 100 g.
              </>
            )}
          </span>
        </div>
      )}

      <div className="tbl">
        <div className="sec">
          <span>Per 100 g</span>
          <span>balk = deel van de grens</span>
        </div>
        {rows.map((r, i) => (
          <div className={`m ${i === 0 && !quiet ? 'worst' : ''}`} key={r.key}>
            <span className="n">
              <Icon name={ICONS[r.key]} size={18} />
              {r.label}
            </span>
            <span className="v">{fmt(r.key, r.value)}</span>
            <span className="t">
              <i style={{ width: `${Math.max(r.ratio * 100, (r.value ?? 0) > 0 ? 4 : 0)}%`, background: barColor(r.ratio) }} />
            </span>
          </div>
        ))}
        <div className="p">
          <span>
            <Icon name="factory" size={18} />
            Bewerking (NOVA)
          </span>
          <span>
            {product.nova ?? '–'}
            {product.nova === 4 ? ' · ultrabewerkt' : product.nova === 1 ? ' · onbewerkt' : ''}
          </span>
        </div>
        <div className="p">
          <span>
            <Icon name="flask" size={18} />
            Additieven
          </span>
          <span>{product.additives.length ? product.additives.join(', ') : 'geen'}</span>
        </div>
        {plus.length > 0 && (
          <div className="p">
            <span>
              <Icon name="plus" size={18} />
              Pluspunten
            </span>
            <span>{plus.join(' · ')}</span>
          </div>
        )}
      </div>
      <Alternatives product={product} onOpenCode={onOpenCode} />
    </div>
  )
}
