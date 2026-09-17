import { memo, useMemo } from 'react'

const BARS_COMPACT = 8
const BARS_TALL = 12

function LightBatteryMeter({ value = 0, color = '#FFFFFF', tall = true, className = '' }) {
  const totalBars = tall ? BARS_TALL : BARS_COMPACT
  const normalized = Math.max(0, Math.min(100, Number(value) || 0))
  const activeCount = Math.round((normalized / 100) * totalBars)

  // Generate bars from top (highest %) to bottom (lowest %)
  const bars = useMemo(() => {
    return Array.from({ length: totalBars }, (_, i) => {
      const levelIndex = totalBars - 1 - i
      const isActive = levelIndex < activeCount
      return {
        id: i,
        threshold: Math.round(((levelIndex + 1) / totalBars) * 100),
        active: isActive,
      }
    })
  }, [activeCount, totalBars])

  return (
    <div className={`flex h-full w-full flex-col justify-between p-1 font-mono ${className}`}>
      {/* Contenedor central de la batería y escala */}
      <div className="flex flex-1 items-center justify-center gap-3.5">
        {/* Celda de batería apilada */}
        <div className="flex flex-col items-center">
          {/* Terminal superior de ánodo metálico Nothing */}
          <div className="h-1.5 w-6 rounded-t-xs border border-b-0 border-white/40 bg-white/20" />

          {/* Chasis transparente ahumado con barras LED */}
          <div
            className={`flex flex-col rounded-xs border border-white/20 bg-[#08090C] ${
              tall ? 'w-20 gap-1 p-1.5' : 'w-16 gap-[2px] p-1'
            }`}
          >
            {bars.map((bar) => (
              <div
                key={bar.id}
                className={`w-full transition-all duration-300 ${
                  tall ? 'h-2 rounded-[1px]' : 'h-[3px]'
                } ${
                  bar.active
                    ? 'bg-white led-glow-glyph shadow-[0_0_5px_rgba(255,255,255,0.85)]'
                    : 'bg-white/[0.04]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Escala lateral graduada técnica */}
        <div
          className={`flex flex-col justify-between py-1 text-[8px] leading-none tracking-wider text-white/40 ${
            tall ? 'h-[148px]' : 'h-[42px]'
          }`}
        >
          <span className={normalized >= 85 ? 'font-bold text-white' : ''}>100 // MÁX</span>
          {tall && (
            <span className={normalized >= 65 && normalized < 85 ? 'font-bold text-white' : ''}>
              75 // ALTO
            </span>
          )}
          <span className={normalized >= 40 && normalized < 65 ? 'font-bold text-white' : ''}>
            50 // NOM
          </span>
          {tall && (
            <span className={normalized >= 20 && normalized < 40 ? 'font-bold text-white' : ''}>
              25 // BAJO
            </span>
          )}
          <span className={normalized < 20 ? 'font-bold text-white/70' : ''}>00 // MIN</span>
        </div>
      </div>

      {/* Rótulo de telemetría inferior en modo tall */}
      {tall && (
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-1 text-[8px] tracking-wider text-white/35">
          <span>{activeCount}/{totalBars} CELDAS ACTIVAS</span>
          <span className={normalized > 75 ? 'text-white/80' : normalized > 30 ? 'text-white/50' : 'text-status-bad'}>
            {normalized > 75 ? 'ALTA ILUMINACIÓN' : normalized > 30 ? 'NIVEL ÓPTIMO' : 'LUZ INSUFICIENTE'}
          </span>
        </div>
      )}
    </div>
  )
}

export default memo(LightBatteryMeter)
