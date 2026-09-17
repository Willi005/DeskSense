import { describe, it, expect } from 'vitest'
import { computeSparklineMatrix, computeRadialDots, mapDbToLevels } from '../../src/lib/dotMatrix'

describe('dotMatrix utilities', () => {
  it('calcula la matriz de puntos para una serie temporal', () => {
    const data = [10, 20, 30, 40]
    const matrix = computeSparklineMatrix(data, { cols: 4, rows: 4, min: 0, max: 40 })
    expect(matrix).toHaveLength(4)
    expect(matrix[0]).toHaveLength(4)
    // En min (0) ningún o 1 punto, en max (40) los 4 puntos encendidos
    expect(matrix[3].filter(Boolean).length).toBe(4)
    expect(matrix[0].filter(Boolean).length).toBeLessThan(4)
  })

  it('calcula los puntos encendidos para un medidor radial', () => {
    const totalDots = 10
    const dotsHalf = computeRadialDots(50, { min: 0, max: 100, totalDots })
    expect(dotsHalf.filter(Boolean).length).toBe(5)

    const dotsFull = computeRadialDots(100, { min: 0, max: 100, totalDots })
    expect(dotsFull.filter(Boolean).length).toBe(10)

    const dotsEmpty = computeRadialDots(0, { min: 0, max: 100, totalDots })
    expect(dotsEmpty.filter(Boolean).length).toBe(0)
  })

  it('mapea decibelios de ruido a columnas de ecualizador', () => {
    const bars = mapDbToLevels(60, 5, 8)
    expect(bars).toHaveLength(5)
    bars.forEach((level) => {
      expect(level).toBeGreaterThanOrEqual(0)
      expect(level).toBeLessThanOrEqual(8)
    })
  })
})
