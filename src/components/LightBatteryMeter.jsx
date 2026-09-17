import { memo, useMemo } from 'react'

const TOTAL_BARS = 8

function LightBatteryMeter({ value = 0, color = '#FFFFFF', className = '' }) {
  const normalized = Math.max(0, Math.min(100, Number(value) || 0))
  const activeCount = Math.round((normalized / 100) * TOTAL_BARS)

  // Generate bars from top (highest %) to bottom (lowest %)
  const bars = useMemo(() => {
    return Array.from({ length: TOTAL_BARS }, (_, i) => {
      const levelIndex = TOTAL_BARS - 1 - i
      const isActive = levelIndex < activeCount
      return {
        id: i,
        threshold: Math.round(((levelIndex + 1) / TOTAL_BARS) * 100),
        active: isActive,
      }
    })
  }, [activeCount])

  return (
    <div className={`flex h-full w-full items-center justify-center gap-3 px-1 font-mono ${className}`}>
      {/* Indicador de batería / celdas apiladas verticalmente */}
      <div className="flex flex-col items-center">
        {/* Terminal superior de batería / contacto de ánodo */}
        <div className="h-1 w-4 rounded-t-xs border border-b-0 border-white/40 bg-white/20" />

        {/* Chasis de la batería con LEDs horizontales */}
        <div className="flex w-16 flex-col gap-[2px] rounded-xs border border-white/20 bg-[#08090C] p-1">
          {bars.map((bar) => (
            <div
              key={bar.id}
              className={`h-[3px] w-full transition-all duration-300 ${
                bar.active
                  ? 'bg-white led-glow-glyph shadow-[0_0_4px_rgba(255,255,255,0.8)]'
                  : 'bg-white/[0.04]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Escala graduada lateral tipo instrumental Nothing */}
      <div className="flex h-[42px] flex-col justify-between py-0.5 text-[8px] leading-none tracking-wider text-white/40">
        <span className={normalized >= 85 ? 'font-bold text-white' : ''}>MAX // 100</span>
        <span className={normalized >= 40 && normalized < 85 ? 'font-bold text-white' : ''}>NOM // 50</span>
        <span className={normalized < 20 ? 'font-bold text-white/70' : ''}>LOW // 00</span>
      </div>
    </div>
  )
}

export default memo(LightBatteryMeter)
