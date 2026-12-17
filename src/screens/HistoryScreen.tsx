import { Icon } from '../components/Icon'
import { MiniMeter } from '../components/Meter'
import { computeScore, zoneOf, type Product } from '../lib/score'

interface Props {
  items: Product[]
  onOpen: (p: Product) => void
  onClear: () => void
}

export function HistoryScreen({ items, onOpen, onClear }: Props) {
  return (
    <div className="screen">
      <div className="top">
        <b>Geschiedenis</b>
        {items.length > 0 && (
          <button
            className="iconbtn"
            aria-label="Geschiedenis wissen"
            onClick={() => window.confirm('Alle gescande producten wissen?') && onClear()}
          >
            <Icon name="trash" size={21} />
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="empty">Je hebt nog niets gescand. Gescande producten komen hier te staan, alleen op dit apparaat.</p>
      ) : (
        <div className="list">
          {items.map((p) => {
            const s = computeScore(p)
            return (
              <button className="brow" key={p.code} onClick={() => onOpen(p)}>
                {p.img ? <img className="pimg" src={p.img} alt="" /> : <span className="pimg blank" />}
                <div className="t">
                  <b>{p.name}</b>
                  <small>{[p.brand, s === null ? 'Geen score' : zoneOf(s).label].filter(Boolean).join(' · ')}</small>
                </div>
                <MiniMeter score={s} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
