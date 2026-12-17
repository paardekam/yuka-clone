import { computeScore, zoneOf, type Product } from './score'

// Deelt een product via het deelmenu van de telefoon, of kopieert de tekst op een computer.
export async function shareProduct(p: Product): Promise<'shared' | 'copied' | 'failed'> {
  const score = computeScore(p)
  const line = score === null ? p.name : `${p.name}: ${score}/100 (${zoneOf(score).label})`
  const text = `${line}. Gescand met Yuka-clone.`
  const url = location.origin + location.pathname
  try {
    if (navigator.share) {
      await navigator.share({ title: p.name, text, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'copied'
  } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError' ? 'shared' : 'failed'
  }
}
