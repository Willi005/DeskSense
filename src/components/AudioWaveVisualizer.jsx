import { memo, useMemo } from 'react'
import { mapDbToLevels } from '../lib/dotMatrix'

/**
 * Ecualizador de ondas acústicas formado por columnas verticales de puntos LED.
 * Mapea el nivel de decibelios del micrófono KY-037 al estilo de la tarjeta "01 AGENT STATUS" del póster.
 */
function AudioWaveVisualizer({
  dbValue = 42,
  color = '#FFFFFF',
  bars = 11,
  dotsPerBar = 8,
  className = '',
}) {
  const levels = useMemo(
    () => mapDbToLevels(dbValue, bars, dotsPerBar),
    [dbValue, bars, dotsPerBar]
  )

  return (
    <div className={`flex items-end justify-center gap-1.5 py-1 ${className}`}>
      {levels.map((activeCount, barIdx) => (
        <div key={barIdx} className="flex flex-col-reverse gap-0.5">
          {Array.from({ length: dotsPerBar }).map((_, dotIdx) => {
            const isActive = dotIdx < activeCount
            const isPeak = dotIdx === activeCount - 1 && isActive

            return (
              <span
                key={dotIdx}
                className="h-1 w-1 rounded-full transition-all duration-150"
                style={{
                  backgroundColor: isActive ? (isPeak ? '#FFFFFF' : color) : '#18191E',
                  opacity: isActive ? 1 : 0.4,
                  boxShadow: isPeak ? '0 0 4px rgba(255, 255, 255, 0.8)' : 'none',
                }}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default memo(AudioWaveVisualizer)
