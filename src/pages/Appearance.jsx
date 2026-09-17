import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import Toggle from '../components/Toggle'
import { useSettings } from '../context/SettingsContext'
import { useTelemetry } from '../context/TelemetryContext'
import { SENSORS, formatValue } from '../lib/sensors'

const TOGGLEABLE = ['pm25', 'temperatura', 'humedad', 'luz', 'ruido']

export default function Appearance() {
  const { settings, update } = useSettings()
  const { values } = useTelemetry()
  const disabled = settings.disabledSensors || []

  const toggleSensor = (key) => {
    const next = disabled.includes(key)
      ? disabled.filter((k) => k !== key)
      : [...disabled, key]
    update({ disabledSensors: next })
  }

  const enableAll = () => update({ disabledSensors: [] })
  const disableAll = () => update({ disabledSensors: [...TOGGLEABLE] })

  const activeCount = TOGGLEABLE.length - disabled.length

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        title="Gestión de Sensores y Módulos"
        subtitle="Configuración del estado de monitoreo y arquitectura del chasis"
      />

      {/* Sección principal: Interruptores de sensores */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-white">
              // SENSORES DEL PANEL
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-white/70">
              {activeCount} DE {TOGGLEABLE.length} ACTIVOS
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={enableAll}
              disabled={disabled.length === 0}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ACTIVAR TODOS
            </button>
            <button
              onClick={disableAll}
              disabled={disabled.length === TOGGLEABLE.length}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            >
              DESACTIVAR TODOS
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          {TOGGLEABLE.map((key) => {
            const sensor = SENSORS[key] || { label: key, icon: 'activity', unit: '' }
            const enabled = !disabled.includes(key)
            const currentValue = values[key]

            return (
              <div
                key={key}
                onClick={() => toggleSensor(key)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleSensor(key)
                  }
                }}
                className={`group flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-all duration-150 ${
                  enabled
                    ? 'border-white/15 bg-[#0C0D10]/80 hover:border-white/30 hover:bg-[#121318]'
                    : 'border-white/[0.04] bg-white/[0.01] opacity-50 hover:opacity-75 hover:border-white/10'
                }`}
              >
                {/* Lado izquierdo: Icono, nombre, valor actual y descripción */}
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      enabled
                        ? 'border-white/20 bg-white/10 text-white'
                        : 'border-white/[0.05] bg-white/[0.02] text-white/30'
                    }`}
                  >
                    <Icon name={sensor.icon} className="h-4 w-4" />
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-mono text-xs font-bold uppercase tracking-wider text-white">
                        {sensor.label}
                      </p>
                      {enabled && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-white led-glow-glyph" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 font-mono text-[10px] text-white/40">
                      <span>{enabled ? 'TELEMETRÍA EN VIVO' : 'MÓDULO EN REPOSO'}</span>
                      {sensor.hint && (
                        <>
                          <span className="text-white/20">·</span>
                          <span className="hidden sm:inline text-white/30">{sensor.hint}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Lado derecho: Lectura actual + Interruptor deslizante */}
                <div className="flex shrink-0 items-center gap-4">
                  {currentValue != null && enabled && (
                    <span className="hidden font-mono text-xs text-white/70 sm:inline">
                      {formatValue(key, currentValue)} {sensor.unit}
                    </span>
                  )}
                  <Toggle
                    checked={enabled}
                    onChange={() => toggleSensor(key)}
                    aria-label={`Habilitar ${sensor.label}`}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <p className="pt-2 font-mono text-[10px] leading-relaxed text-white/35">
          // Los módulos desactivados conservan sus últimas lecturas en el chasis, se omiten del cálculo de confort y no generan alertas automáticas.
        </p>
      </section>

      {/* Sección secundaria: Arquitectura visual Nothing OS */}
      <section className="space-y-3 pt-2">
        <div className="border-b border-white/[0.08] pb-2 font-mono">
          <h2 className="text-xs font-bold uppercase tracking-widest text-white/70">
            // ARQUITECTURA VISUAL NOTHING (R)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
          <div className="rounded-xl border border-white/[0.06] bg-[#0C0D10]/50 p-3.5 space-y-1">
            <span className="text-[10px] text-white/40 uppercase tracking-wider">CHASIS</span>
            <p className="font-bold text-white">NEGRO PURO (#000000)</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0C0D10]/50 p-3.5 space-y-1">
            <span className="text-[10px] text-white/40 uppercase tracking-wider">PANELES</span>
            <p className="font-bold text-white">CRISTAL AHUMADO (#0C0D10)</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0C0D10]/50 p-3.5 space-y-1">
            <span className="text-[10px] text-white/40 uppercase tracking-wider">INTERFAZ GLYPH</span>
            <p className="font-bold text-white">LED BLANCO (#FFFFFF)</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0C0D10]/50 p-3.5 space-y-1">
            <span className="text-[10px] text-white/40 uppercase tracking-wider">NOTHING RED DOT</span>
            <p className="font-bold text-nothing-red">TELEMETRÍA (#E52E2E)</p>
          </div>
        </div>
      </section>
    </div>
  )
}
