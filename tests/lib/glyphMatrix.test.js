import { describe, it, expect } from 'vitest'
import { computeGlyphArcs, computeGlyphStrip, computeGlyphBars } from '../../src/lib/glyphMatrix'

describe('glyphMatrix utilities', () => {
  it('computa tiras Glyph segmentadas correctamente', () => {
    const empty = computeGlyphStrip(0, { min: 0, max: 100, totalSegments: 10 })
    expect(empty.length).toBe(10)
    expect(empty.filter(Boolean).length).toBe(0)

    const half = computeGlyphStrip(50, { min: 0, max: 100, totalSegments: 10 })
    expect(half.filter(Boolean).length).toBe(5)

    const full = computeGlyphStrip(100, { min: 0, max: 100, totalSegments: 10 })
    expect(full.filter(Boolean).length).toBe(10)
  })

  it('computa arcos Glyph de proximidad según distancia', () => {
    const far = computeGlyphArcs(120, 80)
    expect(far.every((arc) => !arc.active)).toBe(true)

    const close = computeGlyphArcs(20, 80)
    expect(close.some((arc) => arc.active)).toBe(true)
  })

  it('computa barras de volumen Glyph para decibelios', () => {
    const bars = computeGlyphBars(55, 11, 8)
    expect(bars.length).toBe(11)
    expect(bars.every((b) => b >= 1 && b <= 8)).toBe(true)
  })
})
