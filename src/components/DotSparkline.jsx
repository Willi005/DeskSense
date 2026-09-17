import { memo, useMemo } from 'react'
import { computeSparklineMatrix } from '../lib/dotMatrix'

/**
 * Gráfico sparkline renderizado como una retícula discreta de puntos LED (Dot-Matrix).
 * Replica el estilo de las tarjetas "09 RETAIL ANALYTICS" y "06 MEDICAL MONITOR" del póster.
 */
function DotSparkline({
  data = [],
  color = '#FFFFFF',
  cols = 32,
  rows = 9,
  className = '',
}) {
  const matrix = useMemo(
    () => computeSparklineMatrix(data, { cols, rows }),
    [data, cols, rows]
  )

  // Cuadrícula cuadrada con puntos pequeños de alta definición
  const dotRadius = 0.95
  const gap = 2.8
  const padding = 2
  const width = padding * 2 + (cols - 1) * gap
  const height = padding * 2 + (rows - 1) * gap

  // Identificar el último punto activo en la columna final
  const lastCol = matrix[matrix.length - 1] || []
  let lastActiveRow = -1
  for (let r = rows - 1; r >= 0; r--) {
    if (lastCol[r]) {
      lastActiveRow = r
      break
    }
  }

  return (
    <div className={`relative flex h-full w-full items-center justify-center ${className}`}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {matrix.map((col, c) =>
          col.map((isActive, r) => {
            const cx = padding + c * gap
            // r = 0 es la fila inferior en la matriz, en SVG se dibuja desde abajo
            const cy = height - padding - r * gap
            const isLatestPeak = c === matrix.length - 1 && r === lastActiveRow

            return (
              <g key={`${c}-${r}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={dotRadius}
                  fill={isActive ? (isLatestPeak ? '#FFFFFF' : color) : '#18191E'}
                  opacity={isActive ? 1 : 0.4}
                  className={isLatestPeak ? 'led-glow-white' : ''}
                />
                {/* Micro-halo para el punto en tiempo real */}
                {isLatestPeak && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={dotRadius * 2.5}
                    fill="#FFFFFF"
                    opacity={0.3}
                    className="animate-pulse"
                  />
                )}
              </g>
            )
          })
        )}
      </svg>
    </div>
  )
}

export default memo(DotSparkline)
