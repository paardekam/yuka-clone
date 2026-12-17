// Voorlopige scoreformule. Bewust klein en leesbaar, zodat je hem later zelf kunt aanpassen.
// Start bij de Nutri-Score-letter, min 5 bij NOVA 4 (ultrabewerkt), min 3 per additief.

export interface Product {
  code: string
  name: string
  brand: string
  qty: string
  img: string
  nutriscore: string | null // a-e
  nova: number | null // 1-4
  additives: string[] // bijv. "E322"
  kcal: number | null
  sugar: number | null // g per 100 g
  satFat: number | null
  salt: number | null
  fibre: number | null
  protein: number | null
}

const BASE: Record<string, number> = { a: 95, b: 80, c: 60, d: 40, e: 20 }

export function computeScore(p: Product): number | null {
  if (!p.nutriscore || !(p.nutriscore in BASE)) return null
  const raw = BASE[p.nutriscore] - (p.nova === 4 ? 5 : 0) - 3 * p.additives.length
  return Math.max(0, Math.min(100, raw))
}

export interface Zone {
  from: number
  to: number
  color: string
  label: string
}

export const ZONES: Zone[] = [
  { from: 0, to: 25, color: '#ee6a52', label: 'Slecht' },
  { from: 25, to: 50, color: '#f0a03a', label: 'Matig' },
  { from: 50, to: 75, color: '#9bd66f', label: 'Goed' },
  { from: 75, to: 100, color: '#52c47d', label: 'Uitstekend' },
]

export const zoneOf = (score: number): Zone =>
  ZONES.find((z) => score < z.to) ?? ZONES[ZONES.length - 1]

export interface Metric {
  key: 'sugar' | 'satFat' | 'salt'
  label: string
  value: number | null
  limit: number // "hoog"-grens per 100 g
  ratio: number // 0..1, deel van de grens
}

// Negatieve voedingswaarden, gesorteerd van zwaarste naar lichtste.
export function negatives(p: Product): Metric[] {
  const list: Omit<Metric, 'ratio'>[] = [
    { key: 'sugar', label: 'Suiker', value: p.sugar, limit: 22.5 },
    { key: 'satFat', label: 'Verzadigd vet', value: p.satFat, limit: 5 },
    { key: 'salt', label: 'Zout', value: p.salt, limit: 1.5 },
  ]
  return list
    .map((m) => ({ ...m, ratio: Math.min((m.value ?? 0) / m.limit, 1) }))
    .sort((a, b) => b.ratio - a.ratio)
}

export const barColor = (ratio: number) =>
  ratio >= 1 ? '#ee6a52' : ratio >= 0.35 ? '#f0a03a' : '#52c47d'
