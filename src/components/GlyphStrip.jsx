import { memo, useMemo } from 'react'
import { computeGlyphStrip } from '../lib/glyphMatrix'

/**
 * Tira de luz LED horizontal segmentada estilo Nothing OS Glyph Interface.
 * Muestra el nivel instantáneo actual del sensor mediante cápsulas de luz discretas.
 */
function GlyphStrip({
  value,
  min = 0,
  max = 100,
  totalSegments = 10,
  color = '#FFFFFF',
  className = '',
}) {
  const segments = useMemo(
    () => computeGlyphStrip(value, { min, max, totalSegments }),
    [value, min, max, totalSegments]
  )

  return (
    <div
      className={`flex items-center gap-1 ${className}`}
      role="progressbar"
      aria-valuenow={value ?? 0}
      aria-valuemin={min}
      aria-valuemax={max}
    >
      {segments.map((isActive, idx) => {
        const isLastActive = isActive && (idx === segments.length - 1 || !segments[idx + 1])
        return (
          <span
            key={idx}
            className="h-1 flex-1 rounded-full transition-all duration-200"
            style={{
              backgroundColor: isActive ? color : '#18191E',
              boxShadow: isLastActive
                ? `0 0 6px ${color}`
                : isActive
                ? `0 0 2px ${color}88`
                : 'none',
              opacity: isActive ? 1 : 0.45,
            }}
          />
        )
      })}
    </div>
  )
}

export default memo(GlyphStrip)
