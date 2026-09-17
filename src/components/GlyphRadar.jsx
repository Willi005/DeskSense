import { memo, useMemo } from 'react'
import { computeGlyphArcs } from '../lib/glyphMatrix'

function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  }
}

function describeArc(x, y, radius, startAngle, endAngle) {
  const start = polarToCartesian(x, y, radius, endAngle)
  const end = polarToCartesian(x, y, radius, startAngle)
  const arcSweep = endAngle - startAngle <= 180 ? '0' : '1'
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${arcSweep} 0 ${end.x} ${end.y}`
}

/**
 * Radar de presencia inspirado en el anillo Glyph central de Nothing Phone.
 * Presenta arcos segmentados de luz blanca que se iluminan progresivamente
 * con la proximidad, y el icónico Nothing Red Dot en el centro emisor.
 */
function GlyphRadar({ present = null, distance = null, className = '' }) {
  const unknown = present === null || present === undefined
  const arcs = useMemo(() => computeGlyphArcs(distance, 80), [distance])

  const size = 150
  const center = size / 2

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <div className="relative">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
        >
          {/* Retícula acústica y miras mecánicas tenues */}
          <line
            x1={center}
            y1={12}
            x2={center}
            y2={size - 12}
            stroke="rgba(255, 255, 255, 0.07)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <line
            x1={12}
            y1={center}
            x2={size - 12}
            y2={center}
            stroke="rgba(255, 255, 255, 0.07)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />

          {/* Arcos Glyph segmentados de luz blanca */}
          {arcs.map((arc) => {
            const pathD = describeArc(center, center, arc.radius, arc.startAngle, arc.endAngle)
            return (
              <g key={arc.id}>
                {/* Pista física inactiva del glifo */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#15161A"
                  strokeWidth={arc.strokeWidth}
                  strokeLinecap="round"
                />
                {/* Segmento de luz LED blanco activo */}
                {arc.active && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={arc.strokeWidth}
                    strokeLinecap="round"
                    className="led-glow-glyph transition-all duration-200"
                  />
                )}
              </g>
            )
          })}

          {/* Centro Emisor — The Nothing Red Dot */}
          {present && (
            <>
              <circle
                cx={center}
                cy={center}
                r={8}
                fill="none"
                stroke="#E52E2E"
                strokeWidth="1"
                className="animate-ping opacity-50"
              />
              <circle
                cx={center}
                cy={center}
                r={4.5}
                fill="#E52E2E"
                className="nothing-red-glow"
              />
            </>
          )}

          {!present && (
            <circle
              cx={center}
              cy={center}
              r={3}
              fill={unknown ? '#3F3F46' : '#22242A'}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="1"
            />
          )}
        </svg>
      </div>

      {/* Lectura digital y serigrafía técnica Nothing OS */}
      <div className="mt-3 flex flex-col items-center text-center">
        <div className="flex items-baseline gap-1">
          <span className="font-matrix text-3xl font-bold tracking-tight text-white">
            {distance != null ? `${Math.round(distance)}` : '—'}
          </span>
          <span className="font-mono text-xs text-white/40">CM</span>
        </div>

        <span
          className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] tracking-wider uppercase"
          style={{
            backgroundColor: present ? 'rgba(229, 46, 46, 0.1)' : 'rgba(255, 255, 255, 0.03)',
            color: present ? '#FFFFFF' : '#71717A',
            border: `1px solid ${present ? 'rgba(229, 46, 46, 0.35)' : 'rgba(255, 255, 255, 0.06)'}`,
          }}
        >
          {present && <span className="nothing-dot animate-pulse" />}
          {!present && <span className="h-1.5 w-1.5 rounded-full bg-[#3F3F46]" />}
          <span>
            {unknown ? 'SIN SEÑAL' : present ? 'PERSONA DETECTADA' : 'ESCRITORIO LIBRE'}
          </span>
        </span>
      </div>
    </div>
  )
}

export default memo(GlyphRadar)
