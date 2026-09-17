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
  const pathD = useMemo(() => {
    const points = 160
    const width = 480
    const centerY = 40
    const maxAmp = 4 + intensity * 28
    const jitter = intensity > 0.4 ? intensity * 6 : 0

    let d = ''

    for (let i = 0; i <= points; i++) {
      const x = (i / points) * width
      const normX = i / points

      // Paquetes de ondas (soplos de sonido dinámicos como en un editor de audio real)
      const packet1 = Math.pow(Math.sin(normX * Math.PI * 3 - phase * 0.5), 4)
      const packet2 = Math.pow(Math.cos(normX * Math.PI * 2.4 + phase * 0.35), 6)
      const envelope = 0.22 + 0.78 * Math.max(packet1, packet2 * 0.88)

      // Oscilación armónica de alta fidelidad: onda portadora acústica densa
      const carrier1 = Math.sin(normX * 95 - phase * 5.2) * 0.75
      const carrier2 = Math.sin(normX * 180 - phase * 8.4) * 0.25
      const erratic = jitter > 0 ? Math.sin(normX * 240 + phase * 12) * (jitter / maxAmp) : 0

      const yOffset = (carrier1 + carrier2 + erratic) * maxAmp * envelope

      // Trazar onda principal
      const y = centerY + yOffset
      if (i === 0) d += `M ${x.toFixed(1)} ${y.toFixed(1)}`
      else d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`
    }

    return d
  }, [phase, intensity])

  const playheadX = 135

  return (
    <div className={`flex h-full w-full flex-col justify-between font-mono ${className}`}>
      {/* 1. Regla de tiempo de audio (DAW timeline ruler superior) */}
      <div className="relative flex h-4.5 w-full shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#07080B] px-3 text-[7.5px] text-white/30 select-none">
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
      <div className="relative flex min-h-[56px] flex-1 items-center justify-center overflow-hidden bg-[#08090C]">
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
          viewBox="0 0 480 80"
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
            y1="40"
            x2="480"
            y2="40"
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

      {/* 3. Rótulo de telemetría acústica */}
      <div className="flex shrink-0 items-center justify-between border-t border-white/[0.08] bg-[#0A0B0E] px-3 py-1.5 text-[8px] tracking-wider text-white/40 select-none">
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
