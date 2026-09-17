import { memo } from 'react'
import TactileCard from './TactileCard'
import Icon from './Icon'
import GlyphStrip from './GlyphStrip'
import MiniChart from './MiniChart'
import LightBatteryMeter from './LightBatteryMeter'
import AudioWaveform from './AudioWaveform'
import TerminalThermometer from './TerminalThermometer'
import PsychrometerGauge from './PsychrometerGauge'
import { SENSORS, classify, formatValue } from '../lib/sensors'

const SENSOR_INDEXES = {
  pm25: '02',
  temperatura: '03',
  humedad: '04',
  luz: '05',
  ruido: '06',
}

const SENSOR_SHORT_LABELS = {
  pm25: 'PM2.5',
  temperatura: 'TEMP',
  humedad: 'HUMEDAD',
  luz: 'LUZ',
  ruido: 'RUIDO',
}

const SENSOR_RANGES = {
  temperatura: { min: 10, max: 35 },
  humedad: { min: 0, max: 100 },
  luz: { min: 0, max: 100 },
  ruido: { min: 30, max: 85 },
  pm25: { min: 0, max: 80 },
}

function SensorCard({
  sensorKey,
  value,
  temperature,
  history = [],
  className = '',
  large = false,
  tall = false,
  wide = false,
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
        title={SENSOR_SHORT_LABELS[sensorKey] || sensor.label}
        statusText="DESACTIVADO"
        statusDot="#64748B"
        hover={false}
        className={`opacity-40 ${className}`}
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-white/[0.04]">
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
      title={SENSOR_SHORT_LABELS[sensorKey] || sensor.label}
      statusText={large || wide ? statusText : undefined}
      statusDot={paused ? '#64748B' : level.color}
      contentClassName="p-3 sm:p-3.5"
      className={`transition-opacity duration-300 ${paused ? 'opacity-65' : ''} ${className}`}
    >
      <div className="flex shrink-0 items-baseline justify-between gap-2" data-selectable>
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-matrix font-bold tracking-tight text-white ${
              large || tall ? 'text-3xl lg:text-4xl' : 'text-2xl sm:text-3xl'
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

      {/* Area visualizadora instrumental Nothing OS segun el sensor */}
      <div
        className={`tactile-well mt-1.5 flex min-h-0 flex-1 flex-col justify-center overflow-hidden ${
          sensorKey === 'ruido' ? '!p-0' : 'px-2.5 py-2'
        }`}
      >
        {sensorKey === 'luz' ? (
          <LightBatteryMeter value={value} color={level.color} tall={tall} />
        ) : sensorKey === 'ruido' ? (
          <AudioWaveform dbValue={value} color={level.color} />
        ) : sensorKey === 'temperatura' ? (
          <TerminalThermometer value={value} color={level.color} />
        ) : sensorKey === 'humedad' ? (
          <PsychrometerGauge value={value} temperature={temperature} color={level.color} />
        ) : (
          <>
            <GlyphStrip
              value={value}
              min={SENSOR_RANGES[sensorKey]?.min ?? 0}
              max={SENSOR_RANGES[sensorKey]?.max ?? 100}
              color={level.color}
              className="mb-1.5 w-full shrink-0"
            />
            <div className="flex min-h-[52px] flex-1 items-center justify-center overflow-hidden">
              <MiniChart
                data={history}
                color={level.color}
                unit={sensor.unit}
                isLarge={large}
              />
            </div>
          </>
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
