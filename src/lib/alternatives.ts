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

// Zoekt populaire producten uit dezelfde categorie met een betere Nutri-Score.
// Eerst in Nederland, anders wereldwijd. Probeert de meest specifieke categorie eerst.
export async function fetchAlternatives(p: Product, signal: AbortSignal): Promise<Alternative[]> {
  const idx = p.nutriscore ? ORDER.indexOf(p.nutriscore) : -1
  if (idx <= 0) return [] // geen letter, of al de beste
  const better = ORDER.slice(0, idx)
  const categories = [...(p.categories ?? [])].filter((c) => c.startsWith('en:')).reverse().slice(0, 4)

  for (const category of categories) {
    for (const dutchOnly of [true, false]) {
      const hits = (await search(category, better, dutchOnly, signal))
        .filter((h) => h.product_name && h.nutriscore_grade && h.code !== p.code)
      if (hits.length >= 3 || (!dutchOnly && hits.length > 0)) {
        return hits
          .sort((a, b) => ORDER.indexOf(a.nutriscore_grade!) - ORDER.indexOf(b.nutriscore_grade!))
          .slice(0, 5)
          .map((h) => ({
            code: h.code,
            name: h.product_name!,
            brand: (h.brands?.[0] ?? '').replace(/^[a-z]{2}:/, ''),
            img: h.image_front_small_url ?? '',
            nutriscore: h.nutriscore_grade!,
          }))
      }
    }
  }
  return []
}
