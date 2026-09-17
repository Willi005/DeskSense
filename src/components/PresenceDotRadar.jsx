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
  const color = unknown ? '#71717A' : present ? '#FFFFFF' : '#52525B'

  // Configuración de 4 anillos concéntricos de alta definición
  const rings = [
    { radius: 18, count: 20 },
    { radius: 32, count: 32 },
    { radius: 46, count: 44 },
    { radius: 60, count: 56 },
  ]
  const size = 144
  const center = size / 2

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* Anillos concéntricos de puntos discretos */}
        {rings.map((ring, ringIdx) => (
          <g
            key={ringIdx}
            className={present ? `animate-pulse-soft` : ''}
            style={{ animationDelay: `${ringIdx * 250}ms` }}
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
                  r={0.95}
                  fill={isActive ? color : '#18191E'}
                  opacity={isActive ? 0.95 - ringIdx * 0.18 : 0.35}
                />
              )
            })}
          </g>
        ))}

        {/* Punto emisor central */}
        <circle
          cx={center}
          cy={center}
          r={present ? 4.5 : 2.5}
          fill={color}
          className={present ? 'led-glow-white animate-ping' : ''}
          opacity={present ? 0.35 : 0.3}
        />
        <circle
          cx={center}
          cy={center}
          r={2.5}
          fill={present ? '#FFFFFF' : '#3F3F46'}
          className={present ? 'led-glow-white' : ''}
        />
      </svg>

      {/* Lectura digital de distancia y estado */}
      <div className="mt-2.5 flex flex-col items-center text-center">
        <span className="font-matrix text-2xl font-bold tracking-tight text-white">
          {distance != null ? `${Math.round(distance)}` : '—'}
          <span className="ml-1 text-xs font-normal text-white/40">cm</span>
        </span>
        <span
          className="mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider"
          style={{
            backgroundColor: present ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)',
            color: present ? '#FFFFFF' : '#71717A',
            border: `1px solid ${present ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.06)'}`,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: present ? '#FFFFFF' : '#71717A',
              boxShadow: present ? '0 0 4px rgba(255, 255, 255, 0.8)' : 'none',
            }}
          />
          {unknown ? 'Sin señal' : present ? 'Persona detectada' : 'Escritorio libre'}
        </span>
      </div>
    </div>
  )
}

export default memo(PresenceDotRadar)
