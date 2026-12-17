import { BASE, type Product } from './score'

export interface Alternative {
  code: string
  name: string
  brand: string
  img: string
  nutriscore: string
}

interface Hit {
  code: string
  product_name?: string
  brands?: string[]
  nutriscore_grade?: string
  image_front_small_url?: string
}

const ORDER = Object.keys(BASE) // a..e, beste eerst

async function search(category: string, grades: string[], dutchOnly: boolean, signal: AbortSignal): Promise<Hit[]> {
  const q = [
    `categories:"${category}"`,
    `nutriscore_grade:(${grades.join(' OR ')})`,
    dutchOnly ? 'countries:"en:netherlands"' : null,
  ]
    .filter(Boolean)
    .join(' AND ')
  const url =
    'https://search.openfoodfacts.org/search?' +
    new URLSearchParams({
      q,
      page_size: '15',
      sort_by: '-unique_scans_n',
      fields: 'code,product_name,brands,nutriscore_grade,image_front_small_url',
    })
  const res = await fetch(url, { signal })
  if (!res.ok) return []
  const data = await res.json()
  return (data.hits ?? []) as Hit[]
}

const BASE_URL = 'https://search.openfoodfacts.org/search?'

// Hoeveel producten met een betere score zitten er in deze categorie?
async function countIn(category: string, grades: string[], signal: AbortSignal): Promise<number> {
  const q = `categories:"${category}" AND nutriscore_grade:(${grades.join(' OR ')})`
  const res = await fetch(BASE_URL + new URLSearchParams({ q, page_size: '1', fields: 'code' }), { signal })
  if (!res.ok) return 0
  return ((await res.json()).count as number) ?? 0
}

// De categorielijst van Open Food Facts is niet op volgorde van specificiteit en bevat ruis
// (bijv. een categorie van 19 producten waar ook jam in zit). We kiezen daarom de kleinste
// categorie met minstens 100 producten: specifiek genoeg om te passen, groot genoeg om betrouwbaar te zijn.
async function pickCategory(categories: string[], grades: string[], signal: AbortSignal): Promise<string | null> {
  const list = categories.filter((c) => c.startsWith('en:')).slice(-8)
  const counts = await Promise.all(list.map((c) => countIn(c, grades, signal).catch(() => 0)))
  const ranked = list
    .map((c, i) => ({ c, n: counts[i] }))
    .filter((x) => x.n >= 100)
    .sort((a, b) => a.n - b.n)
  return ranked[0]?.c ?? null
}

const prettyBrand = (raw: string | undefined) => {
  const b = (raw ?? '').replace(/^[a-z]{2}:/, '').replace(/-/g, ' ').trim()
  return b === b.toLowerCase() ? b.replace(/\b\p{L}/gu, (m) => m.toUpperCase()) : b
}

// Zoekt populaire producten uit dezelfde categorie met een betere Nutri-Score.
// Eerst in Nederland, anders wereldwijd.
export async function fetchAlternatives(p: Product, signal: AbortSignal): Promise<Alternative[]> {
  const idx = p.nutriscore ? ORDER.indexOf(p.nutriscore) : -1
  if (idx <= 0) return [] // geen letter, of al de beste
  const better = ORDER.slice(0, idx)
  const category = await pickCategory(p.categories ?? [], better, signal)
  if (!category) return []

  for (const dutchOnly of [true, false]) {
    const hits = (await search(category, better, dutchOnly, signal)).filter(
      (h) => h.product_name && h.nutriscore_grade && h.code !== p.code,
    )
    if (hits.length >= 3 || (!dutchOnly && hits.length > 0)) {
      return hits
        .sort((a, b) => ORDER.indexOf(a.nutriscore_grade!) - ORDER.indexOf(b.nutriscore_grade!))
        .slice(0, 5)
        .map((h) => ({
          code: h.code,
          name: h.product_name!,
          brand: prettyBrand(h.brands?.[0]),
          img: h.image_front_small_url ?? '',
          nutriscore: h.nutriscore_grade!,
        }))
    }
  }
  return []
}
