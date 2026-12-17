import { useCallback, useState } from 'react'
import type { Product } from './score'

const KEY = 'yuka-clone:history:v1'
const MAX = 100

function read(): Product[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Product[]) : []
  } catch {
    return []
  }
}

// Scangeschiedenis, lokaal opgeslagen. Nieuwste bovenaan, elk product maar één keer.
export function useHistory() {
  const [items, setItems] = useState<Product[]>(read)

  const add = useCallback((p: Product) => {
    setItems((prev) => {
      const next = [p, ...prev.filter((x) => x.code !== p.code)].slice(0, MAX)
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clear = useCallback(() => {
    localStorage.removeItem(KEY)
    setItems([])
  }, [])

  return { items, add, clear }
}
