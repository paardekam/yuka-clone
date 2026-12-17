import { describe, expect, it } from 'vitest'
import { computeScore, isEstimated, type Product } from './score'

const base: Product = {
  code: '1', name: 'Test', brand: '', qty: '', img: '', categories: [],
  nutriscore: null, nova: null, additives: [], kcal: null,
  sugar: null, satFat: null, salt: null, fibre: null, protein: null,
}
const make = (o: Partial<Product>): Product => ({ ...base, ...o })

describe('computeScore', () => {
  it('Nutella-achtig: E, NOVA 4, 1 additief = 12', () => {
    expect(computeScore(make({ nutriscore: 'e', nova: 4, additives: ['E322'], protein: 6.3, fibre: 0 }))).toBe(12)
  })
  it('water: A, NOVA 1 = 95', () => {
    expect(computeScore(make({ nutriscore: 'a', nova: 1 }))).toBe(95)
  })
  it('NOVA 3 geeft min 2', () => {
    expect(computeScore(make({ nutriscore: 'c', nova: 3 }))).toBe(58)
  })
  it('additieven tellen maximaal min 15', () => {
    expect(computeScore(make({ nutriscore: 'a', additives: Array(9).fill('E100') }))).toBe(80)
  })
  it('vezels en eiwit geven pluspunten', () => {
    expect(computeScore(make({ nutriscore: 'b', fibre: 4, protein: 9 }))).toBe(85)
  })
  it('blijft tussen 0 en 100', () => {
    expect(computeScore(make({ nutriscore: 'e', nova: 4, additives: Array(9).fill('E100') }))).toBe(0)
    expect(computeScore(make({ nutriscore: 'a', fibre: 5, protein: 20 }))).toBe(100)
  })
  it('zonder letter en zonder voedingswaarden: geen score', () => {
    expect(computeScore(make({}))).toBeNull()
  })
  it('zonder letter schat hij uit voedingswaarden', () => {
    const p = make({ sugar: 0, satFat: 0, salt: 0 })
    expect(isEstimated(p)).toBe(true)
    expect(computeScore(p)).toBe(65)
    expect(computeScore(make({ sugar: 30, satFat: 10, salt: 2 }))).toBe(0 + 0 + 0 + Math.max(0, 65 - 40 - 15 - 15))
  })
})
