import { useState } from 'react'
import { Icon } from '../components/Icon'
import { MiniMeter } from '../components/Meter'
import { useScanner } from '../lib/useScanner'
import { computeScore, type Product } from '../lib/score'

export type ScanState =
  | { status: 'idle' }
  | { status: 'loading'; code: string }
  | { status: 'found'; product: Product }
  | { status: 'error'; message: string }

interface Props {
  state: ScanState
  onCode: (code: string) => void
  onReset: () => void
  onOpen: (p: Product) => void
}

export function ScanScreen({ state, onCode, onReset, onOpen }: Props) {
  const scanning = state.status === 'idle' || state.status === 'error'
  const { videoRef, error, torch, canFlip, flip, facing, mirrored } = useScanner(scanning, onCode)
  const [typing, setTyping] = useState(false)
  const [value, setValue] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const code = value.replace(/\D/g, '')
    if (code.length >= 8 && code.length <= 14) {
      setTyping(false)
      setValue('')
      onCode(code)
    }
  }

  const code = state.status === 'loading' ? state.code : state.status === 'found' ? state.product.code : null

  return (
    <div className="screen">
      <div className="top">
        <b>Scan</b>
        <div className="tools">
        {canFlip && (
          <button className="iconbtn" onClick={flip} aria-label={facing === 'environment' ? 'Voorste camera' : 'Achterste camera'}>
            <Icon name="flipcam" size={26} weight={1.2} />
          </button>
        )}
        {torch.available && (
          <button className="iconbtn" onClick={torch.toggle} aria-label={torch.on ? 'Flits uit' : 'Flits aan'}>
            <Icon name={torch.on ? 'bolt' : 'boltoff'} size={22} />
          </button>
        )}
        </div>
      </div>

      <div className="cam">
        <video ref={videoRef} className={mirrored ? 'mirror' : ''} muted playsInline />
        <div className="frame">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="code">
          {code ? (
            <>
              <span>Code</span>
              <b>{code}</b>
            </>
          ) : (
            <span>Richt op de streepjescode</span>
          )}
        </div>
        {(state.status === 'error' || (error && state.status === 'idle')) && (
          <p className="notice" role="alert">
            {state.status === 'error' ? state.message : error}
          </p>
        )}
      </div>

      {state.status === 'loading' && <div className="peek muted">Product opzoeken…</div>}
      {state.status === 'found' && (
        <button className="peek" onClick={() => onOpen(state.product)}>
          {state.product.img ? <img className="pimg" src={state.product.img} alt="" /> : <span className="pimg blank" />}
          <div className="t">
            <b>{state.product.name}</b>
            <small>{[state.product.brand, state.product.qty].filter(Boolean).join(' · ')}</small>
          </div>
          <MiniMeter score={computeScore(state.product)} />
          <span className="chv">
            <Icon name="chevr" />
          </span>
        </button>
      )}

      {typing && (
        <form className="typebox" onSubmit={submit}>
          <input
            autoFocus
            inputMode="numeric"
            placeholder="Cijfers onder de streepjescode"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Streepjescode"
          />
          <button type="submit" className="main">
            Zoek
          </button>
        </form>
      )}

      <div className="dock">
        <button onClick={() => setTyping((t) => !t)}>
          <Icon name={typing ? 'x' : 'kbd'} />
          {typing ? 'Sluiten' : 'Code typen'}
        </button>
        <button className="main" onClick={onReset} disabled={state.status === 'idle'}>
          <Icon name="again" />
          Scan opnieuw
        </button>
      </div>
    </div>
  )
}
