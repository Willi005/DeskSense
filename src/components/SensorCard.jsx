import { memo } from 'react'
import TactileCard from './TactileCard'
import Icon from './Icon'
import DotSparkline from './DotSparkline'
import AudioWaveVisualizer from './AudioWaveVisualizer'
import { SENSORS, classify, formatValue } from '../lib/sensors'

const SENSOR_INDEXES = {
  pm25: '02',
  temperatura: '03',
  humedad: '04',
  luz: '05',
  ruido: '06',
}

function SensorCard({
  sensorKey,
  value,
  history = [],
  className = '',
  large = false,
  paused = false,
  disabled = false,
}) {
  const sensor = SENSORS[sensorKey] || { label: sensorKey, icon: 'activity', unit: '' }
  const level = classify(sensorKey, value)
  const descriptor = sensor.descriptor && value != null ? sensor.descriptor(value) : null
  const index = SENSOR_INDEXES[sensorKey] || '—'

  // Sensor deshabilitado desde Apariencia: modulo en estado apagado
  if (disabled) {
    return (
      <TactileCard
        index={index}
        title={sensor.label}
        statusText="OFFLINE"
        statusDot="#475569"
        hover={false}
        className={`opacity-50 grayscale ${className}`}
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
            <Icon name="eye-off" className="h-5 w-5 text-white/30" />
          </span>
          <p className="font-mono text-[11px] tracking-wider text-white/40 uppercase">Módulo Deshabilitado</p>
        </div>
      </TactileCard>
    )
  }

  const statusText = paused ? 'STANDBY' : level.label

  return (
    <TactileCard
      index={index}
      title={sensor.label}
      statusText={statusText}
      statusDot={paused ? '#64748B' : level.color}
      className={`transition-opacity duration-300 ${paused ? 'opacity-65' : ''} ${className}`}
    >
      <div className="flex shrink-0 items-baseline justify-between gap-2" data-selectable>
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-matrix font-bold tracking-tight text-white ${
              large ? 'text-4xl lg:text-5xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {formatValue(sensorKey, value)}
          </span>
          {sensor.unit && (
            <span className="font-mono text-xs text-white/40">{sensor.unit}</span>
          )}
        </div>
        {descriptor && (
          <span className="truncate font-mono text-[10px] uppercase tracking-wider text-white/45">
            {descriptor}
          </span>
        )}
      </div>

      {/* Area visualizadora en matriz de puntos LED dentro de well táctil */}
      <div className="tactile-well mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 py-1.5">
        {sensorKey === 'ruido' ? (
          <AudioWaveVisualizer dbValue={value} color={level.color} />
        ) : (
          <DotSparkline
            data={history}
            color={level.color}
            cols={large ? 48 : 30}
            rows={large ? 12 : 8}
          />
        )}
      </div>

      {large && sensor.hint && (
        <p className="mt-2 hidden shrink-0 font-mono text-[10px] leading-relaxed text-white/35 lg:block">
          {sensor.hint}
        </p>
      )}
    </TactileCard>
  )
}

export default memo(SensorCard)
