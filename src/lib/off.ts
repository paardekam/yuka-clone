import type { Product } from './score'

const FIELDS = [
  'product_name',
  'brands',
  'quantity',
  'image_front_small_url',
  'nutriscore_grade',
  'nova_group',
  'additives_tags',
  'categories_tags',
  'nutriments',
].join(',')

type Num = number | string | null | undefined
const num = (v: Num): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

export class NotFoundError extends Error {}

export async function fetchProduct(code: string): Promise<Product> {
  const res = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`,
  )
  if (!res.ok && res.status !== 404) throw new Error(`Open Food Facts gaf status ${res.status}`)
  const data = await res.json()
  if (data.status !== 1 || !data.product) throw new NotFoundError('Product niet gevonden')
  const p = data.product
  const n = p.nutriments ?? {}
  return {
    code,
    name: p.product_name || 'Onbekend product',
    brand: (p.brands || '').split(',')[0].trim(),
    qty: String(p.quantity || '').replace(/\s+e$/, ''), // Open Food Facts plakt soms een 'e' (geschat) achter de hoeveelheid
    img: p.image_front_small_url || '',
    nutriscore: typeof p.nutriscore_grade === 'string' ? p.nutriscore_grade.toLowerCase() : null,
    nova: num(p.nova_group),
    additives: ((p.additives_tags ?? []) as string[]).map((t) => t.replace(/^en:/, '').toUpperCase()),
    categories: ((p.categories_tags ?? []) as string[]),
    kcal: num(n['energy-kcal_100g']),
    sugar: num(n['sugars_100g']),
    satFat: num(n['saturated-fat_100g']),
    salt: num(n['salt_100g']),
    fibre: num(n['fiber_100g']),
    protein: num(n['proteins_100g']),
  }
}
