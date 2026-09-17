import { memo, useMemo } from 'react'

/**
 * Cálculo del Punto de Rocío (Dew Point) mediante la fórmula psicrométrica de Magnus-Tetens:
 * Td = (b * alpha) / (a - alpha)
 * donde alpha = (a * T) / (b + T) + ln(RH / 100)
 * Constantes para rango ambiental estándar: a = 17.625, b = 243.04 °C
 */
function computeDewPoint(temperature, humidity) {
  if (temperature == null || humidity == null || humidity <= 0) return null
  const a = 17.625
  const b = 243.04
  const rh = Math.min(100, Math.max(1, humidity))
  const alpha = (a * temperature) / (b + temperature) + Math.log(rh / 100)
  const dew = (b * alpha) / (a - alpha)
  return Math.round(dew * 10) / 10
}

const SEGMENT_COUNT = 8

function PsychrometerGauge({
  value = 50,
  temperature = 22,
  color = '#FFFFFF',
  className = '',
}) {
  const currentHum = value != null ? Math.min(100, Math.max(0, value)) : 50
  const currentTemp = temperature != null ? temperature : 22
  const dewPoint = useMemo(() => computeDewPoint(currentTemp, currentHum), [currentTemp, currentHum])

  // Margen respecto al punto de condensación en superficies (Delta T = T - Td)
  const deltaT = dewPoint != null ? Math.max(0, currentTemp - dewPoint) : 10
  const isCondensationRisk = deltaT < 2.5
  const isDry = currentHum < 35
  const isOptimal = currentHum >= 35 && currentHum <= 65

  // Diagnóstico Nothing OS
  const diagTag = isCondensationRisk
    ? 'CONDENSA'
    : isDry
    ? 'SECO'
    : isOptimal
    ? 'CONFORT'
    : 'SATURADO'

  // Humedad: 8 segmentos (0 a 100%) -> cada segmento son 12.5%
  const humSegments = useMemo(() => {
    return Array.from({ length: SEGMENT_COUNT }, (_, idx) => {
      const threshold = (idx + 0.5) * (100 / SEGMENT_COUNT)
      return currentHum >= threshold
    }).reverse()
  }, [currentHum])

  // Punto de Rocío: 8 segmentos (0°C a 24°C) -> cada segmento 3°C
  const dewSegments = useMemo(() => {
    const dew = dewPoint != null ? dewPoint : 10
    return Array.from({ length: SEGMENT_COUNT }, (_, idx) => {
      const threshold = (idx + 0.5) * (24 / SEGMENT_COUNT)
      return dew >= threshold
    }).reverse()
  }, [dewPoint])

  return (
    <div className={`flex h-full w-full flex-col justify-between select-none font-mono ${className}`}>
      {/* 1. Cabecera técnica de doble columna Nothing OS */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] pb-1 text-[8px] tracking-wider uppercase text-white/40">
        <span className="w-8 text-left">HR // REL</span>
        <span className="text-[7px] text-white/20">PSICRÓMETRO</span>
        <span className="w-8 text-right">ROCÍO // TD</span>
      </div>

      {/* 2. Doble columna simétrica con consola central perfectamente centrada */}
      <div className="grid flex-1 grid-cols-[32px_1fr_32px] items-center gap-2 py-1">
        {/* Columna A: Humedad Relativa */}
        <div className="flex flex-col items-center justify-center gap-1">
          <div className="flex w-full flex-col gap-[2px] rounded-[2px] border border-white/[0.08] bg-[#07080B] p-1 shadow-inner">
            {humSegments.map((active, i) => (
              <div
                key={`hum-seg-${i}`}
                className="h-1.5 w-full rounded-[0.5px] transition-all duration-300"
                style={{
                  backgroundColor: active
                    ? (isOptimal ? '#FFFFFF' : color)
                    : 'rgba(255, 255, 255, 0.08)',
                  boxShadow: active
                    ? `0 0 4px ${isOptimal ? 'rgba(255, 255, 255, 0.7)' : color + '99'}`
                    : 'none',
                }}
              />
            ))}
          </div>
          <span className="text-[8px] font-semibold text-white/80 leading-none">
            {Math.round(currentHum)}%
          </span>
        </div>

        {/* Consola Central: Diagnóstico Nothing y Margen de Rocío centrado */}
        <div className="flex flex-col items-center justify-center text-center my-auto px-1">
          {/* Badge de Confort */}
          <span
            className={`text-[8px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-xs border ${
              isCondensationRisk
                ? 'border-nothing-red bg-nothing-red/20 text-nothing-red'
                : isOptimal
                ? 'border-white/25 bg-white/[0.08] text-white'
                : 'border-white/15 bg-white/[0.03] text-white/60'
            }`}
          >
            {diagTag}
          </span>

          {/* Valor Margen Rocío */}
          <div className="my-1.5 flex flex-col items-center">
            <span className="text-[7.5px] text-white/40 tracking-wider uppercase leading-none">
              MARGEN ROCÍO
            </span>
            <span className="mt-1 text-xs font-bold text-white tracking-tight leading-none">
              +{deltaT.toFixed(1)}°C
            </span>
          </div>

          {/* Subtítulo de condensación */}
          <div className="flex items-center justify-center gap-1 text-[7px] text-white/35 uppercase">
            <span className={`h-1 w-1 rounded-full ${isCondensationRisk ? 'bg-nothing-red animate-pulse' : 'bg-white/40'}`} />
            <span>{isCondensationRisk ? 'CONDENSACIÓN' : 'SUP. SECA'}</span>
          </div>
        </div>

        {/* Columna B: Punto de Rocío (Dew Point Td) */}
        <div className="flex flex-col items-center justify-center gap-1">
          <div className="flex w-full flex-col gap-[2px] rounded-[2px] border border-white/[0.08] bg-[#07080B] p-1 shadow-inner">
            {dewSegments.map((active, i) => (
              <div
                key={`dew-seg-${i}`}
                className="h-1.5 w-full rounded-[0.5px] transition-all duration-300"
                style={{
                  backgroundColor: active
                    ? (isCondensationRisk ? '#E52E2E' : '#FFFFFF')
                    : 'rgba(255, 255, 255, 0.08)',
                  boxShadow: active
                    ? (isCondensationRisk
                        ? '0 0 4px rgba(229, 46, 46, 0.8)'
                        : '0 0 4px rgba(255, 255, 255, 0.7)')
                    : 'none',
                }}
              />
            ))}
          </div>
          <span className="text-[8px] font-semibold text-white/80 leading-none">
            {dewPoint != null ? `${dewPoint.toFixed(1)}°` : '—'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default memo(PsychrometerGauge)
