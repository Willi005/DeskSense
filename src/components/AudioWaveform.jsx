import { memo, useMemo, useId } from 'react'

function AudioWaveform({ dbValue = 35, color = '#FFFFFF', className = '' }) {
  const filterId = `wave-glow-${useId().replace(/[:]/g, '')}`
  const db = Math.max(30, Math.min(90, Number(dbValue) || 35))

  // Normalized intensity 0 (quiet, ~30dB) to 1 (loud, >=80dB)
  const intensity = Math.max(0, Math.min(1, (db - 30) / 50))

  // Generate responsive waveform path:
  // When quiet: low amplitude, smooth sine wave.
  // When loud: high amplitude, high frequency, jagged harmonic peaks.
  const pathD = useMemo(() => {
    const points = 40
    const width = 200
    const centerY = 30

    // Amplitude ranges from 3px (quiet) to 24px (loud)
    const amp = 3 + intensity * 22

    // Frequency and harmonic distortion increase with loudness
    const primaryFreq = 1.5 + intensity * 3.5
    const harmonicFreq = 3 + intensity * 6
    const jitterFactor = intensity * 4

    let d = ''
    for (let i = 0; i <= points; i++) {
      const x = (i / points) * width
      const t = (i / points) * Math.PI * 2 * primaryFreq

      // Sine wave plus harmonic distortion
      let yOffset = Math.sin(t) * amp + Math.sin((i / points) * Math.PI * 2 * harmonicFreq) * (amp * 0.35)

      // When noise is loud, add erratic pseudo-random harmonics
      if (intensity > 0.4) {
        const erratic = Math.sin(i * 1.7) * Math.cos(i * 0.9) * jitterFactor
        yOffset += erratic
      }

      // Taper the ends so the wave starts and ends cleanly at center
      const taper = Math.sin((i / points) * Math.PI)
      const y = centerY + yOffset * taper

      if (i === 0) d += `M ${x.toFixed(1)} ${y.toFixed(1)}`
      else d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`
    }
    return d
  }, [intensity])

  return (
    <div className={`flex h-full w-full flex-col justify-between p-1 font-mono ${className}`}>
      {/* Osciloscopio de onda acústica */}
      <div className="relative flex min-h-[44px] flex-1 items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 200 60"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Línea de referencia central punteada */}
          <line
            x1="0"
            y1="30"
            x2="200"
            y2="30"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeDasharray="2 3"
            strokeWidth="1"
          />

          {/* Trazo de onda de audio reactivo */}
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth={intensity > 0.6 ? '1.8' : '1.4'}
            filter={`url(#${filterId})`}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-200"
          />
        </svg>
      </div>

      {/* Rótulo de estado acústico */}
      <div className="flex items-center justify-between border-t border-white/[0.06] pt-1 text-[8px] tracking-wider text-white/40">
        <span>30 dB // BASE</span>
        <span className={intensity > 0.6 ? 'font-bold text-nothing-red' : intensity > 0.3 ? 'text-white/70' : 'text-white/40'}>
          {intensity > 0.65 ? 'ERRÁTICO // ACTIVO' : intensity > 0.3 ? 'MODERADO // REGULAR' : 'CALMADO // SILENCIO'}
        </span>
        <span>85 dB // PICO</span>
      </div>
    </div>
  )
}

export default memo(AudioWaveform)
