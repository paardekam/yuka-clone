// Scoreformule (versie 2), bewust klein en leesbaar zodat je hem zelf kunt aanpassen.
//
// 1. Basis: de Nutri-Score-letter van Open Food Facts (A 95, B 80, C 60, D 40, E 20).
//    Ontbreekt de letter, dan schatten we een basis uit suiker, verzadigd vet en zout.
// 2. Bewerking (NOVA): groep 4 min 5, groep 3 min 2.
// 3. Additieven: min 3 per additief, samen maximaal min 15.
// 4. Pluspunten: vezels vanaf 3 g per 100 g +3, eiwit vanaf 8 g per 100 g +2.
// De uitkomst blijft tussen 0 en 100.

export interface Product {
  code: string
  name: string
  brand: string
  qty: string
  img: string
  categories: string[] // Open Food Facts-categorieën, bijv. "en:chocolate-spreads"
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

export const BASE: Record<string, number> = { a: 95, b: 80, c: 60, d: 40, e: 20 }

const hasLetter = (p: Product) => p.nutriscore !== null && p.nutriscore in BASE
const hasNutrients = (p: Product) => [p.sugar, p.satFat, p.salt].some((v) => v !== null)

// Alleen een schatting als er geen Nutri-Score-letter is.
export const isEstimated = (p: Product) => !hasLetter(p) && hasNutrients(p)

function baseScore(p: Product): number | null {
  if (hasLetter(p)) return BASE[p.nutriscore as string]
  if (!hasNutrients(p)) return null
  const r = negatives(p)
  const by = (k: string) => r.find((m) => m.key === k)?.ratio ?? 0
  return 65 - 40 * by('sugar') - 15 * by('satFat') - 15 * by('salt')
}

export function computeScore(p: Product): number | null {
  const base = baseScore(p)
  if (base === null) return null
  const nova = p.nova === 4 ? 5 : p.nova === 3 ? 2 : 0
  const additives = Math.min(15, 3 * p.additives.length)
  const bonus = ((p.fibre ?? 0) >= 3 ? 3 : 0) + ((p.protein ?? 0) >= 8 ? 2 : 0)
  return Math.round(Math.max(0, Math.min(100, base - nova - additives + bonus)))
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
