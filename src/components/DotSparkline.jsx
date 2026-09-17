import { memo, useMemo } from 'react'
import { computeSparklineMatrix } from '../lib/dotMatrix'

/**
 * Gráfico sparkline renderizado como una retícula discreta de puntos LED (Dot-Matrix).
 * Replica el estilo de las tarjetas "09 RETAIL ANALYTICS" y "06 MEDICAL MONITOR" del póster.
 */
function DotSparkline({
  data = [],
  color = '#FF6E00',
  cols = 24,
  rows = 7,
  className = '',
}) {
  const matrix = useMemo(
    () => computeSparklineMatrix(data, { cols, rows }),
    [data, cols, rows]
  )

  // Dimensiones para la cuadrícula SVG
  const dotRadius = 1.2
  const gapX = 4.0
  const gapY = 4.2
  const paddingX = 3
  const paddingY = 3
  const width = paddingX * 2 + (cols - 1) * gapX
  const height = paddingY * 2 + (rows - 1) * gapY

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
        className="h-full w-full overflow-visible"
        preserveAspectRatio="none"
      >
        {matrix.map((col, c) =>
          col.map((isActive, r) => {
            const cx = paddingX + c * gapX
            // r = 0 es la fila inferior en la matriz, por lo que en SVG se dibuja desde abajo
            const cy = height - paddingY - r * gapY
            const isLatestPeak = c === matrix.length - 1 && r === lastActiveRow

            return (
              <g key={`${c}-${r}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={dotRadius}
                  fill={isActive ? (isLatestPeak ? '#FFFFFF' : color) : '#25272F'}
                  opacity={isActive ? 1 : 0.45}
                  className={isLatestPeak ? 'led-glow-amber' : ''}
                />
                {/* Micro-halo para el punto en tiempo real */}
                {isLatestPeak && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={dotRadius * 2.2}
                    fill={color}
                    opacity={0.35}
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
