import { useCallback, useState } from 'react'

const KEY = 'yuka-clone:favorites:v1'

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

// Favoriete producten (alleen de streepjescodes), lokaal opgeslagen.
export function useFavorites() {
  const [codes, setCodes] = useState<string[]>(read)

  const toggle = useCallback((code: string) => {
    setCodes((prev) => {
      const next = prev.includes(code) ? prev.filter((c) => c !== code) : [code, ...prev]
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const has = useCallback((code: string) => codes.includes(code), [codes])

  return { codes, has, toggle }
}
