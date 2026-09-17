import { memo, useMemo } from 'react'

const TOTAL_SEGMENTS = 16
const MIN_TEMP = 10
const MAX_TEMP = 35

function TerminalThermometer({ value = 22, color = '#FFFFFF', className = '' }) {
  const temp = Math.max(MIN_TEMP, Math.min(MAX_TEMP, Number(value) || 22))
  const percent = (temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)
  const activeSegments = Math.round(percent * TOTAL_SEGMENTS)

  const segments = useMemo(() => {
    return Array.from({ length: TOTAL_SEGMENTS }, (_, i) => {
      const segTemp = MIN_TEMP + ((i + 1) / TOTAL_SEGMENTS) * (MAX_TEMP - MIN_TEMP)
      const isOptimal = segTemp >= 20 && segTemp <= 24
      return {
        id: i,
        active: i < activeSegments,
        isOptimal,
      }
    })
  }, [activeSegments])

  const statusLabel =
    temp < 18 ? 'FRÍO // SUB' : temp > 26 ? 'CALOR // ELEVADO' : 'NOMINAL // ÓPTIMO'

  return (
    <div className={`flex h-full w-full flex-col justify-center gap-1.5 px-1 font-mono ${className}`}>
      {/* Cabecera de estado */}
      <div className="flex items-center justify-between text-[8px] leading-none tracking-wider text-white/40">
        <span>THERMAL // 10-35°C</span>
        <span className={temp >= 20 && temp <= 24 ? 'font-bold text-white' : 'text-status-moderate'}>
          {statusLabel}
        </span>
      </div>

      {/* Tubo de mercurio digital estilo Nothing */}
      <div className="flex items-center gap-1.5">
        {/* Bulbo de mercurio / reservorio izquierdo */}
        <div className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#0A0B0E]">
          <span className="h-1.5 w-1.5 rounded-full bg-white led-glow-glyph" />
        </div>

        {/* Tubo graduado con segmentos LED horizontales */}
        <div className="flex flex-1 items-center gap-[2px] rounded-xs border border-white/20 bg-[#08090C] p-[2px]">
          {segments.map((seg) => (
            <div
              key={seg.id}
              className={`h-2 flex-1 rounded-none transition-all duration-200 ${
                seg.active
                  ? seg.isOptimal
                    ? 'bg-white led-glow-glyph shadow-[0_0_4px_rgba(255,255,255,0.7)]'
                    : 'bg-white/80'
                  : seg.isOptimal
                  ? 'border-y border-white/20 bg-white/[0.04]'
                  : 'bg-white/[0.03]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Escala de graduación inferior */}
      <div className="flex items-center justify-between px-1 text-[8px] leading-none tracking-widest text-white/35">
        <span>10°C</span>
        <span className="text-white/60">20°-24° OPT</span>
        <span>35°C</span>
      </div>
    </div>
  )
}

export default memo(TerminalThermometer)
