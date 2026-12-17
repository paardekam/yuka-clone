import { useCallback, useRef, useState } from 'react'
import { Icon, type IconName } from './components/Icon'
import { fetchProduct, NotFoundError } from './lib/off'
import { useFavorites } from './lib/favorites'
import { useHistory } from './lib/history'
import type { Product } from './lib/score'
import { HistoryScreen } from './screens/HistoryScreen'
import { ProductScreen } from './screens/ProductScreen'
import { ScanScreen, type ScanState } from './screens/ScanScreen'

type Tab = 'scan' | 'product' | 'history'

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'scan', label: 'Scan', icon: 'scan' },
  { id: 'product', label: 'Product', icon: 'bag' },
  { id: 'history', label: 'Geschiedenis', icon: 'hist' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('scan')
  const [scan, setScan] = useState<ScanState>({ status: 'idle' })
  const [current, setCurrent] = useState<Product | null>(null)
  const history = useHistory()
  const favorites = useFavorites()
  const busy = useRef(false)
  const addToHistory = history.add

  const onCode = useCallback(
    async (code: string) => {
      if (busy.current) return
      busy.current = true
      setScan({ status: 'loading', code })
      try {
        const product = await fetchProduct(code)
        addToHistory(product)
        setCurrent(product)
        setScan({ status: 'found', product })
      } catch (e) {
        setScan({
          status: 'error',
          message:
            e instanceof NotFoundError
              ? `Product ${code} staat niet in Open Food Facts.`
              : 'Opzoeken mislukt. Controleer je internetverbinding.',
        })
        // korte pauze zodat dezelfde onbekende code niet direct opnieuw wordt opgezocht
        setTimeout(() => {
          busy.current = false
        }, 2500)
        return
      }
      busy.current = false
    },
    [addToHistory],
  )

  const open = (p: Product) => {
    setCurrent(p)
    setTab('product')
  }

  // Alternatief openen: product ophalen en tonen, zonder het aan de geschiedenis toe te voegen.
  const openCode = async (code: string) => {
    try {
      setCurrent(await fetchProduct(code))
    } catch {
      /* blijft op het huidige product staan */
    }
  }

  return (
    <div className="app">
      <main>
        {tab === 'scan' && (
          <ScanScreen state={scan} onCode={onCode} onReset={() => setScan({ status: 'idle' })} onOpen={open} />
        )}
        {tab === 'product' && (
          <ProductScreen
            product={current} onBack={() => setTab('scan')} onOpenCode={openCode}
            favorite={current ? favorites.has(current.code) : false}
            onToggleFavorite={favorites.toggle}
          />
        )}
        {tab === 'history' && <HistoryScreen items={history.items} favorites={favorites.codes} onOpen={open} onClear={history.clear} />}
      </main>
      <nav className="tabbar" aria-label="Hoofdmenu">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'on' : ''}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
          >
            <Icon name={t.icon} size={23} weight={tab === t.id ? 2 : 1.75} />
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
