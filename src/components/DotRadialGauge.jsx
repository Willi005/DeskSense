import { memo, useMemo } from 'react'
import { computeRadialDots } from '../lib/dotMatrix'

/**
 * Medidor circular formado por un anillo de puntos LED discretos.
 * Replica el estilo de las tarjetas "03 DEVICE OVERVIEW" y "07 BIO SENSOR" del póster.
 */
function DotRadialGauge({
  value,
  min = 0,
  max = 100,
  totalDots = 48,
  color = '#FFFFFF',
  unit = '',
  label = '',
  size = 110,
  className = '',
}) {
  const activeDots = useMemo(
    () => computeRadialDots(value, { min, max, totalDots }),
    [value, min, max, totalDots]
  )

  const radius = 42
  const center = size / 2
  const dotRadius = 1.1

  // Empezar en -210° y terminar en 30° (arco abierto inferior de 240°)
  const startAngle = -220 * (Math.PI / 180)
  const endAngle = 40 * (Math.PI / 180)
  const angleRange = endAngle - startAngle

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {activeDots.map((isActive, i) => {
          const angle = startAngle + (i / (totalDots - 1)) * angleRange
          const cx = center + radius * Math.cos(angle)
          const cy = center + radius * Math.sin(angle)

          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={dotRadius}
              fill={isActive ? color : '#18191E'}
              opacity={isActive ? 1 : 0.4}
              className={isActive ? 'transition-all duration-300' : ''}
            />
          )
        })}
      </svg>

      {/* Lectura central del valor */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-matrix text-xl font-bold tracking-tight text-white">
          {value != null ? Math.round(value) : '—'}
          <span className="ml-0.5 text-xs font-normal text-white/50">{unit}</span>
        </span>
        {label && <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">{label}</span>}
      </div>
    </div>
  )
}

export default memo(DotRadialGauge)
