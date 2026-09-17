import { memo } from 'react'

/**
 * Radar ultrasónico concéntrico formado por anillos de puntos LED.
 * Simula el haz acústico del sensor HC-SR04 al estilo de la tarjeta "10 ENTERTAINMENT" del póster.
 */
function PresenceDotRadar({
  present = null,
  distance = null,
  className = '',
}) {
  const unknown = present === null || present === undefined
  const color = unknown ? '#8A93A6' : present ? '#10B981' : '#FF6E00'

  // Configuración de los 3 anillos concéntricos
  const rings = [
    { radius: 24, count: 16 },
    { radius: 42, count: 28 },
    { radius: 60, count: 40 },
  ]
  const size = 150
  const center = size / 2

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* Anillos concéntricos de puntos */}
        {rings.map((ring, ringIdx) => (
          <g
            key={ringIdx}
            className={present ? `animate-pulse-soft` : ''}
            style={{ animationDelay: `${ringIdx * 300}ms` }}
          >
            {Array.from({ length: ring.count }).map((_, i) => {
              const angle = (i / ring.count) * 2 * Math.PI
              const cx = center + ring.radius * Math.cos(angle)
              const cy = center + ring.radius * Math.sin(angle)
              const isActive = present

              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={1.4}
                  fill={isActive ? color : '#25272F'}
                  opacity={isActive ? 0.9 - ringIdx * 0.2 : 0.35}
                />
              )
            })}
          </g>
        ))}

        {/* Punto emisor central */}
        <circle
          cx={center}
          cy={center}
          r={present ? 5 : 3.5}
          fill={color}
          className={present ? 'led-glow-green animate-ping' : ''}
          opacity={present ? 0.35 : 0.5}
        />
        <circle
          cx={center}
          cy={center}
          r={3.5}
          fill={present ? color : '#3A3D48'}
          className={present ? 'led-glow-green' : ''}
        />
      </svg>

      {/* Lectura digital de distancia y estado */}
      <div className="mt-3 flex flex-col items-center text-center">
        <span className="font-matrix text-2xl font-bold tracking-tight text-white">
          {distance != null ? `${Math.round(distance)}` : '—'}
          <span className="ml-1 text-xs font-normal text-white/40">cm</span>
        </span>
        <span
          className="mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider"
          style={{
            backgroundColor: `${color}18`,
            color: color,
            border: `1px solid ${color}33`,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: color }}
          />
          {unknown ? 'Sin señal' : present ? 'Persona detectada' : 'Escritorio libre'}
        </span>
      </div>
    </div>
  )
}

export default memo(PresenceDotRadar)
