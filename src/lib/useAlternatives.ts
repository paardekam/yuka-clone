import { useEffect, useState } from 'react'
import { fetchAlternatives, type Alternative } from './alternatives'
import type { Product } from './score'

type State = { status: 'loading' } | { status: 'done'; items: Alternative[] } | { status: 'error' }

export function useAlternatives(product: Product): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const ctrl = new AbortController()
    setState({ status: 'loading' })
    fetchAlternatives(product, ctrl.signal)
      .then((items) => setState({ status: 'done', items }))
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ status: 'error' })
      })
    return () => ctrl.abort()
  }, [product])

  return state
}
