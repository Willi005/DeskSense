/**
 * Utilidades matemáticas para discretización y visualización en matriz de puntos LED.
 */

/**
 * Discretiza una serie de valores numéricos en una cuadrícula binaria de puntos LED.
 * @param {Array<number|{value: number}>} points - Serie temporal de valores
 * @param {object} options - { cols: 24, rows: 8, min, max }
 * @returns {boolean[][]} - Matriz [col][row], true si el punto está encendido (row 0 = base inferior)
 */
export function computeSparklineMatrix(points = [], { cols = 24, rows = 8, min = null, max = null } = {}) {
  const validPoints = points
    .map((p) => (typeof p === 'object' && p !== null ? p.value : p))
    .filter((v) => v != null && !isNaN(v))

  if (validPoints.length === 0) {
    return Array.from({ length: cols }, () => Array(rows).fill(false))
  }

  const effectiveMin = min != null ? min : Math.min(...validPoints)
  const effectiveMax = max != null ? max : Math.max(...validPoints)
  const range = effectiveMax === effectiveMin ? 1 : effectiveMax - effectiveMin

  // Muestreo o extrapolación a `cols` columnas
  const columnValues = []
  if (validPoints.length <= cols) {
    const pad = cols - validPoints.length
    for (let i = 0; i < pad; i++) columnValues.push(validPoints[0])
    for (let i = 0; i < validPoints.length; i++) columnValues.push(validPoints[i])
  } else {
    for (let c = 0; c < cols; c++) {
      const idx = Math.floor((c / (cols - 1)) * (validPoints.length - 1))
      columnValues.push(validPoints[idx])
    }
  }

  // Generar cuadrícula binaria: row 0 es el piso, row rows-1 es el techo
  return columnValues.map((val) => {
    const normalized = Math.max(0, Math.min(1, (val - effectiveMin) / range))
    const activeRows = Math.max(1, Math.round(normalized * rows))
    const col = []
    for (let r = 0; r < rows; r++) {
      col.push(r < activeRows)
    }
    return col
  })
}

/**
 * Calcula qué puntos de un anillo circular se encuentran activos.
 * @param {number} value - Valor actual
 * @param {object} options - { min: 0, max: 100, totalDots: 36 }
 * @returns {boolean[]} - Array de booleanos indicando qué puntos están encendidos
 */
export function computeRadialDots(value, { min = 0, max = 100, totalDots = 36 } = {}) {
  if (value == null || isNaN(value)) {
    return Array(totalDots).fill(false)
  }
  const clamped = Math.max(min, Math.min(max, value))
  const range = max === min ? 1 : max - min
  const activeCount = Math.round(((clamped - min) / range) * totalDots)
  return Array.from({ length: totalDots }, (_, i) => i < activeCount)
}

/**
 * Mapea un nivel de decibelios a alturas de columnas de ecualizador.
 * @param {number} dbValue - Nivel en dB (ej. 35 - 85 dB)
 * @param {number} maxBars - Número de columnas verticales
 * @param {number} dotsPerBar - Altura máxima de puntos por columna
 * @returns {number[]} - Altura de puntos encendidos por columna
 */
export function mapDbToLevels(dbValue, maxBars = 5, dotsPerBar = 8) {
  if (dbValue == null || isNaN(dbValue)) {
    return Array(maxBars).fill(1)
  }
  const norm = Math.max(0, Math.min(1, (dbValue - 35) / 50))
  const baseLevel = Math.max(1, Math.round(norm * dotsPerBar))

  const multipliers = [0.75, 0.9, 1.0, 0.85, 0.7]
  return Array.from({ length: maxBars }, (_, i) => {
    const mult = multipliers[i % multipliers.length]
    return Math.max(1, Math.min(dotsPerBar, Math.round(baseLevel * mult)))
  })
}
