import { memo, useState, useEffect, useMemo, useId } from 'react'

function AudioWaveform({ dbValue = 35, color = '#FFFFFF', className = '' }) {
  const reactId = useId().replace(/[:]/g, '')
  const glowFilterId = `wave-glow-${reactId}`

  const db = Math.max(30, Math.min(90, Number(dbValue) || 35))
  // Intensidad normalizada de 0 (silencio ~30dB) a 1 (ruido fuerte >=80dB)
  const intensity = Math.max(0, Math.min(1, (db - 30) / 50))

  // Fase de oscilación continua impulsada por requestAnimationFrame
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    let animId
    let lastTime = performance.now()

    const loop = (currentTime) => {
      const delta = Math.min(0.1, (currentTime - lastTime) / 1000)
      lastTime = currentTime
      // Velocidad base suave con incremento según intensidad de decibelios
      const speed = 2.2 + intensity * 3.5
      setPhase((prev) => (prev + delta * speed) % 10000)
      animId = requestAnimationFrame(loop)
    }

    animId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animId)
  }, [intensity])

  // Generar trazado de onda de sonido continua con paquetes de onda y oscilación armónica
  const { pathD, miniPathD } = useMemo(() => {
    const points = 120
    const width = 480
    const centerY = 36
    const maxAmp = 4 + intensity * 26
    const jitter = intensity > 0.4 ? intensity * 5 : 0

    let d = ''
    let miniD = ''

    for (let i = 0; i <= points; i++) {
      const x = (i / points) * width
      const normX = i / points

      // Paquetes de ondas (soplos de sonido intercalados como en un DAW real)
      const packet1 = Math.pow(Math.sin(normX * Math.PI * 3 - phase * 0.45), 4)
      const packet2 = Math.pow(Math.cos(normX * Math.PI * 2.2 + phase * 0.3), 6)
      const envelope = 0.25 + 0.75 * Math.max(packet1, packet2 * 0.85)

      // Oscilación armónica primaria y secundaria
      const carrier1 = Math.sin(normX * 42 - phase * 3.2)
      const carrier2 = Math.sin(normX * 88 - phase * 5.4) * 0.35
      const erratic = jitter > 0 ? Math.sin(normX * 160 + phase * 8) * (jitter / maxAmp) : 0

      const yOffset = (carrier1 + carrier2 + erratic) * maxAmp * envelope

      // Trazar onda principal
      const y = centerY + yOffset
      if (i === 0) d += `M ${x.toFixed(1)} ${y.toFixed(1)}`
      else d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`

      // Miniatura DAW inferior
      const miniY = 8 + yOffset * 0.22
      if (i === 0) miniD += `M ${x.toFixed(1)} ${miniY.toFixed(1)}`
      else miniD += ` L ${x.toFixed(1)} ${miniY.toFixed(1)}`
    }

    return { pathD: d, miniPathD: miniD }
  }, [phase, intensity])

  const playheadX = 135

  return (
    <div className={`flex h-full w-full flex-col justify-between font-mono ${className}`}>
      {/* 1. Regla de tiempo de audio (DAW timeline ruler superior) */}
      <div className="relative flex h-4 w-full items-center justify-between border-b border-white/[0.08] bg-[#07080B] px-3 text-[7.5px] text-white/30 select-none">
        <span>00:00.00</span>
        <span className="hidden sm:inline">00:02.50</span>
        <span>00:05.00</span>
        <span className="hidden sm:inline">00:07.50</span>
        <span>00:10.00</span>

        {/* Marcas de compás / ticks en el ruler */}
        <div className="absolute inset-x-0 bottom-0 flex justify-between px-2">
          {Array.from({ length: 25 }).map((_, i) => (
            <div
              key={i}
              className={`w-[1px] bg-white/${i % 5 === 0 ? '25' : '10'} ${
                i % 5 === 0 ? 'h-1.5' : 'h-1'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2. Pantalla principal del osciloscopio con cabezal rojo Nothing */}
      <div className="relative flex min-h-[55px] flex-1 items-center justify-center overflow-hidden bg-[#08090C]">
        {/* Cabezal de reproducción / scanner rojo (Nothing Red Playhead) */}
        <div
          className="pointer-events-none absolute bottom-0 top-0 z-10 flex flex-col items-center"
          style={{ left: `${(playheadX / 480) * 100}%` }}
        >
          {/* Marcador superior */}
          <div className="h-1.5 w-2 -translate-y-0.5 rounded-b-xs bg-nothing-red shadow-[0_0_6px_rgba(229,46,46,0.9)]" />
          {/* Línea vertical de barrido */}
          <div className="w-[1.5px] flex-1 bg-nothing-red shadow-[0_0_8px_rgba(229,46,46,0.8)]" />
        </div>

        {/* Gradiente de estela roja a la izquierda del cabezal */}
        <div
          className="pointer-events-none absolute bottom-0 top-0 z-0 bg-gradient-to-r from-transparent via-nothing-red/[0.12] to-nothing-red/[0.22]"
          style={{
            left: `${Math.max(0, (playheadX - 60) / 480) * 100}%`,
            width: `${(60 / 480) * 100}%`,
          }}
        />

        {/* Lienzo SVG de la onda continua */}
        <svg
          viewBox="0 0 480 72"
          preserveAspectRatio="none"
          className="relative z-5 h-full w-full overflow-visible"
        >
          <defs>
            <filter id={glowFilterId} x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="1.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Línea central de referencia cero acústica */}
          <line
            x1="0"
            y1="36"
            x2="480"
            y2="36"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeDasharray="2 3"
            strokeWidth="1"
          />

          {/* Trazo continuo de la onda de audio oscilante */}
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth={intensity > 0.6 ? '1.8' : '1.4'}
            filter={`url(#${glowFilterId})`}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* 3. Pista miniatura de visión general inferior (Mini DAW track) */}
      <div className="relative h-3.5 w-full border-t border-white/[0.06] bg-[#050608] px-2">
        <svg viewBox="0 0 480 14" preserveAspectRatio="none" className="h-full w-full opacity-40">
          <path d={miniPathD} fill="none" stroke="#FFFFFF" strokeWidth="1" />
        </svg>
        {/* Indicador de posición en mini-pista */}
        <div
          className="absolute bottom-0 top-0 w-[1px] bg-nothing-red"
          style={{ left: `${(playheadX / 480) * 100}%` }}
        />
      </div>

      {/* 4. Rótulo de telemetría acústica */}
      <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0A0B0E] px-3 py-1 text-[8px] tracking-wider text-white/40">
        <span>30 dB // BASE</span>
        <span className={intensity > 0.6 ? 'font-bold text-nothing-red' : intensity > 0.3 ? 'text-white/80' : 'text-white/45'}>
          {intensity > 0.65 ? 'ERRÁTICO // ACTIVO' : intensity > 0.3 ? 'OSCILACIÓN // MODERADA' : 'OSCILACIÓN // CONTINUA'}
        </span>
        <span>85 dB // PICO</span>
      </div>
    </div>
  )
}

export default memo(AudioWaveform)
