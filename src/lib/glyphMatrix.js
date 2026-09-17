/**
 * Utilidades matemáticas para la Interfaz Glyph de Nothing (R).
 */

/**
 * Computa qué segmentos de una tira horizontal Glyph deben encenderse.
 * @param {number} value - Valor numérico actual
 * @param {object} options - { min: 0, max: 100, totalSegments: 10 }
 * @returns {boolean[]} - Array de booleanos indicando qué segmentos están activos
 */
export function computeGlyphStrip(value, { min = 0, max = 100, totalSegments = 10 } = {}) {
  if (value == null || isNaN(value)) {
    return Array(totalSegments).fill(false)
  }
  const clamped = Math.max(min, Math.min(max, value))
  const range = max === min ? 1 : max - min
  const activeCount = Math.round(((clamped - min) / range) * totalSegments)
  return Array.from({ length: totalSegments }, (_, i) => i < activeCount)
}

/**
 * Computa los arcos Glyph de proximidad concéntricos para presencia.
 * @param {number} distance - Distancia en cm (HC-SR04)
 * @param {number} maxDistance - Umbral de proximidad en cm (default 80 cm)
 * @returns {Array<{id: string, radius: number, startAngle: number, endAngle: number, strokeWidth: number, active: boolean, intensity: number}>}
 */
export function computeGlyphArcs(distance, maxDistance = 80) {
  const ARC_CONFIGS = [
    { id: 'outer', radius: 56, startAngle: -140, endAngle: 140, strokeWidth: 3.5 },
    { id: 'mid', radius: 42, startAngle: -130, endAngle: 130, strokeWidth: 3.5 },
    { id: 'inner', radius: 28, startAngle: -120, endAngle: 120, strokeWidth: 3.5 },
  ]

  if (distance == null || isNaN(distance) || distance > maxDistance) {
    return ARC_CONFIGS.map((arc) => ({ ...arc, active: false, intensity: 0.2 }))
  }

  const proximity = Math.max(0, Math.min(1, 1 - distance / maxDistance))
  return ARC_CONFIGS.map((arc, idx) => {
    const threshold = (idx + 1) / (ARC_CONFIGS.length + 1)
    const active = proximity >= threshold * 0.5
    return {
      ...arc,
      active,
      intensity: active ? 1 : 0.25,
    }
  })
}

/**
 * Computa las alturas de segmentos para el ecualizador acústico Glyph.
 * @param {number} dbValue - Nivel de ruido en dB
 * @param {number} totalBars - Cantidad de barras verticales
 * @param {number} segmentsPerBar - Segmentos máximos por barra
 * @returns {number[]} - Cantidad de segmentos encendidos por barra
 */
export function computeGlyphBars(dbValue, totalBars = 11, segmentsPerBar = 8) {
  if (dbValue == null || isNaN(dbValue)) {
    return Array(totalBars).fill(1)
  }
  const norm = Math.max(0, Math.min(1, (dbValue - 35) / 50))
  const baseLevel = Math.max(1, Math.round(norm * segmentsPerBar))
  const multipliers = [0.65, 0.8, 0.95, 1.0, 0.9, 0.75, 0.9, 1.0, 0.85, 0.7, 0.6]

  return Array.from({ length: totalBars }, (_, i) => {
    const mult = multipliers[i % multipliers.length]
    return Math.max(1, Math.min(segmentsPerBar, Math.round(baseLevel * mult)))
  })
}
