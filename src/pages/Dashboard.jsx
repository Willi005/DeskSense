import PageHeader from '../components/PageHeader'
import TactileCard from '../components/TactileCard'
import Icon from '../components/Icon'
import SensorCard from '../components/SensorCard'
import PresenceCard from '../components/PresenceCard'
import RecommendationsCard from '../components/RecommendationsCard'
import NotConfigured from '../components/NotConfigured'
import { useTelemetry } from '../context/TelemetryContext'
import { useSettings } from '../context/SettingsContext'
import { useFocus } from '../context/FocusContext'

export default function Dashboard({ onOpenAssistant, onNavigate }) {
  const { phase: focusPhase, suggestedTask } = useFocus()
  const { values, history, presence, isConfigured, lastUpdate } = useTelemetry()
  const { settings } = useSettings()
  const off = (key) => (settings.disabledSensors || []).includes(key)

  const updated = lastUpdate
    ? new Date(lastUpdate).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null

  // Cuando no hay nadie frente al escritorio, el dispositivo pausa la medicion activa
  const paused = presence === false

  if (!isConfigured) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Telemetría ambiental en tiempo real" />
        <NotConfigured
          onConfigure={() => onNavigate('settings')}
          message="Conecta con ThingsBoard desde Ajustes para activar los módulos de telemetría."
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Consola de Telemetría"
        subtitle={
          paused
            ? 'Monitoreo en pausa · sin presencia en escritorio'
            : updated
            ? `Última sincronización · ${updated}`
            : 'Esperando primer paquete de datos…'
        }
      />

      {/* Ventana de concentración activa con diseño Nothing OS */}
      {focusPhase === 'active' && !paused && (
        <TactileCard
          hover={false}
          className="mb-4 flex flex-row items-center gap-3 border-white/20 bg-[#0C0D10]/90 !p-3.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/20 bg-white/10 text-white">
            <Icon name="check" className="h-4 w-4 text-white" />
          </span>
          <p className="font-mono text-xs leading-relaxed text-white/80">
            <span className="font-bold text-white uppercase tracking-wider font-ndot">
              // PROTOCOLO DE CONCENTRACIÓN ACTIVO //
            </span>{' '}
            {suggestedTask ? (
              <>
                Condición ambiental óptima. Tarea sugerida:{' '}
                <span className="font-semibold text-white">«{suggestedTask.title}»</span>.
              </>
            ) : (
              'Entorno en condición nominal sostenida para trabajo profundo.'
            )}
          </p>
        </TactileCard>
      )}

      {paused && (
        <TactileCard
          hover={false}
          className="mb-4 flex flex-row items-center gap-3 border-white/[0.08] bg-[#0C0D10]/70 !p-3.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/10 bg-white/[0.03]">
            <Icon name="user-x" className="h-4 w-4 text-white/40" />
          </span>
          <p className="font-mono text-xs leading-relaxed text-white/50">
            <span className="font-semibold text-white/70 uppercase tracking-wider font-ndot">
              // MODO REPOSO // SIN PRESENCIA
            </span>{' '}
            Escritorio desocupado. Telemetría activa en pausa para conservación de energía.
          </p>
        </TactileCard>
      )}

      {/* Bento Grid modular táctil equilibrado: Luz vertical, Ruido horizontal continuo */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:auto-rows-[195px] sm:gap-3.5 lg:grid-cols-4 lg:auto-rows-[172px] xl:auto-rows-[195px] lg:gap-3">
        {/* Módulo 01: Presencia / Radar ultrasónico (Col 1, Filas 1-2) */}
        <PresenceCard
          present={presence}
          distance={values.distancia}
          className="sm:col-span-1 sm:row-span-2 lg:col-span-1 lg:row-span-2 lg:col-start-1 lg:row-start-1"
        />

        {/* Módulo 05: Luz / Batería LED vertical Nothing (Col 2, Filas 1-2) */}
        <SensorCard
          sensorKey="luz"
          value={values.luz}
          history={history.luz}
          tall
          paused={paused}
          disabled={off('luz')}
          className="sm:col-span-1 sm:row-span-2 lg:col-span-1 lg:row-span-2 lg:col-start-2 lg:row-start-1"
        />

        {/* Módulo 06: Ruido / Osciloscopio acústico continuo tipo DAW (Cols 3-4, Fila 1) */}
        <SensorCard
          sensorKey="ruido"
          value={values.ruido}
          history={history.ruido}
          wide
          paused={paused}
          disabled={off('ruido')}
          className="sm:col-span-2 sm:row-span-1 lg:col-span-2 lg:row-span-1 lg:col-start-3 lg:row-start-1"
        />

        {/* Módulos secundarios 03 & 04: Temperatura y Humedad (Cols 3 y 4, Fila 2) */}
        <SensorCard
          sensorKey="temperatura"
          value={values.temperatura}
          history={history.temperatura}
          paused={paused}
          disabled={off('temperatura')}
          className="sm:col-span-1 sm:row-span-1 lg:col-span-1 lg:row-span-1 lg:col-start-3 lg:row-start-2"
        />
        <SensorCard
          sensorKey="humedad"
          value={values.humedad}
          history={history.humedad}
          paused={paused}
          disabled={off('humedad')}
          className="sm:col-span-1 sm:row-span-1 lg:col-span-1 lg:row-span-1 lg:col-start-4 lg:row-start-2"
        />

        {/* Módulo 02: Calidad de Aire PM2.5 con gran pantalla (Cols 1-2, Filas 3-4) */}
        <SensorCard
          sensorKey="pm25"
          value={values.pm25}
          history={history.pm25}
          large
          paused={paused}
          disabled={off('pm25')}
          className="sm:col-span-2 sm:row-span-2 lg:col-span-2 lg:row-span-2 lg:col-start-1 lg:row-start-3"
        />

        {/* Módulo 07: Agente IA ambiental (Cols 3-4, Filas 3-4) */}
        <RecommendationsCard
          onOpenAssistant={onOpenAssistant}
          className="sm:col-span-2 sm:row-span-2 lg:col-span-2 lg:row-span-2 lg:col-start-3 lg:row-start-3"
        />
      </div>
    </>
  )
}
