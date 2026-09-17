import { memo, useMemo } from 'react'
import { computeGlyphBars } from '../lib/glyphMatrix'

/**
 * Ecualizador vertical en segmentos Glyph estilo Nothing (R).
 * Representa los decibelios acústicos como columnas luminosas discretas.
 */
function GlyphAudioVisualizer({
  dbValue = 42,
  color = '#FFFFFF',
  bars = 11,
  segmentsPerBar = 8,
  className = '',
}) {
  const levels = useMemo(
    () => computeGlyphBars(dbValue, bars, segmentsPerBar),
    [dbValue, bars, segmentsPerBar]
  )

  return (
    <div className={`flex items-end justify-center gap-1.5 py-1 ${className}`}>
      {levels.map((activeCount, barIdx) => (
        <div key={barIdx} className="flex flex-col-reverse gap-0.5">
          {Array.from({ length: segmentsPerBar }).map((_, segIdx) => {
            const isActive = segIdx < activeCount
            const isPeak = segIdx === activeCount - 1 && isActive

            return (
              <span
                key={segIdx}
                className="h-1 w-2 rounded-sm transition-all duration-150"
                style={{
                  backgroundColor: isActive ? (isPeak ? '#FFFFFF' : color) : '#15161A',
                  opacity: isActive ? 1 : 0.35,
                  boxShadow: isPeak
                    ? '0 0 5px rgba(255, 255, 255, 0.95)'
                    : isActive
                    ? `0 0 2px ${color}66`
                    : 'none',
                }}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default memo(GlyphAudioVisualizer)
