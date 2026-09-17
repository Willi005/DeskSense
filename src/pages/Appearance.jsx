import PageHeader from '../components/PageHeader'
import TactileCard from '../components/TactileCard'
import Icon from '../components/Icon'
import Toggle from '../components/Toggle'
import { useSettings } from '../context/SettingsContext'
import { SENSORS } from '../lib/sensors'

const TOGGLEABLE = ['pm25', 'temperatura', 'humedad', 'luz', 'ruido']

export default function Appearance() {
  const { settings, update } = useSettings()
  const disabled = settings.disabledSensors || []

  const toggleSensor = (key) => {
    const next = disabled.includes(key)
      ? disabled.filter((k) => k !== key)
      : [...disabled, key]
    update({ disabledSensors: next })
  }

  return (
    <>
      <PageHeader title="Apariencia & Módulos" subtitle="Configuración visual del chasis y gestión de sensores" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Identidad de la consola */}
        <TactileCard index="01" title="ARQUITECTURA VISUAL" hover={false} className="self-start p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20">
              <Icon name="palette" className="h-5 w-5 text-accent" />
            </span>
            <div>
              <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-white">
                DeerFlow AIoT Console
              </h3>
              <p className="font-mono text-[11px] text-white/45">Cyber-física táctil con matriz de puntos LED</p>
            </div>
          </div>

          <div className="tactile-well rounded-2xl p-4 font-mono text-xs space-y-3 text-white/75">
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-2">
              <span className="text-white/40">CHASIS BASE:</span>
              <span className="text-white">GRAFITO OBSIDIANA (#0D0E11)</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-2">
              <span className="text-white/40">ACENTO PRIMARIO:</span>
              <span className="text-accent font-bold">CYBER AMBER (#FF6E00)</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-2">
              <span className="text-white/40">VISUALIZACIÓN:</span>
              <span className="text-status-good">RETÍCULA DE PUNTOS LED (SVG)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/40">ESTILO DE SUPERFICIE:</span>
              <span className="text-white">TACTILE MATE CON OCLUSIÓN</span>
            </div>
          </div>

          <p className="mt-4 font-mono text-[11px] leading-relaxed text-white/40">
            La interfaz opera en modo oscuro de alto contraste continuo para optimizar la visibilidad de los emisores LED y reducir el consumo de GPU.
          </p>
        </TactileCard>

        {/* Tablero de habilitación de sensores */}
        <TactileCard index="02" title="INTERRUPTORES DE HARDWARE" hover={false} className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20">
              <Icon name="eye" className="h-5 w-5 text-accent" />
            </span>
            <div>
              <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-white">
                Sensores del Panel
              </h3>
              <p className="font-mono text-[11px] text-white/45">Activa o desactiva la medición de cada sensor</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {TOGGLEABLE.map((key) => {
              const sensor = SENSORS[key] || { label: key, icon: 'activity' }
              const enabled = !disabled.includes(key)
              return (
                <div
                  key={key}
                  className="tactile-well flex items-center justify-between gap-3 p-3 transition-colors hover:border-white/[0.08]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: enabled ? 'rgba(255,110,0,0.12)' : 'rgba(255,255,255,0.04)',
                        color: enabled ? '#FF6E00' : '#475569',
                      }}
                    >
                      <Icon name={sensor.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold text-white/85 uppercase">
                        {sensor.label}
                      </p>
                      <p className="truncate font-mono text-[10px] text-white/40">
                        {enabled ? '// MÓDULO ACTIVO' : '// MÓDULO EN REPOSO'}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={enabled}
                    onChange={() => toggleSensor(key)}
                    aria-label={`Habilitar ${sensor.label}`}
                  />
                </div>
              )
            })}
          </div>

          <p className="mt-4 font-mono text-[10px] leading-relaxed text-white/35">
            // Al deshabilitar un módulo, su tarjeta entra en reposo atenuado y se omite en el cálculo del índice de confort.
          </p>
        </TactileCard>
      </div>
    </>
  )
}
