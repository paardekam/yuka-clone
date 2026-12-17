import { useState } from 'react'
import { Icon } from '../components/Icon'
import { MiniMeter } from '../components/Meter'
import { computeScore, zoneOf, type Product } from '../lib/score'

interface Props {
  items: Product[]
  favorites: string[]
  onOpen: (p: Product) => void
  onClear: () => void
}

export function HistoryScreen({ items: all, favorites, onOpen, onClear }: Props) {
  const [onlyFav, setOnlyFav] = useState(false)
  const items = onlyFav ? all.filter((p) => favorites.includes(p.code)) : all
  return (
    <div className="screen">
      <div className="top">
        <b>Geschiedenis</b>
        {all.length > 0 && (
          <button
            className="iconbtn"
            aria-label="Geschiedenis wissen"
            onClick={() => window.confirm('Alle gescande producten wissen?') && onClear()}
          >
            <Icon name="trash" size={21} />
          </button>
        )}
      </div>
      {all.length > 0 && (
        <div className="seg" role="group" aria-label="Filter">
          <button aria-pressed={!onlyFav} onClick={() => setOnlyFav(false)}>
            Alles
          </button>
          <button aria-pressed={onlyFav} onClick={() => setOnlyFav(true)}>
            <Icon name="heart" size={16} filled={onlyFav} />
            Favorieten
          </button>
        </div>
      )}
      {items.length === 0 ? (
        <p className="empty">
          {onlyFav
            ? 'Nog geen favorieten. Tik op het hartje bij een product om het hier te bewaren.'
            : 'Je hebt nog niets gescand. Gescande producten komen hier te staan, alleen op dit apparaat.'}
        </p>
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
