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
          className="mb-4 border-white/20 bg-[#0C0D10]/95"
          contentClassName="!flex-row items-center gap-3.5 !p-3.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/20 bg-white/10 text-white">
            <Icon name="check" className="h-4 w-4 text-white" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs leading-relaxed text-white/80">
              <span className="mr-2 font-bold uppercase tracking-wider text-white font-ndot">
                // PROTOCOLO DE CONCENTRACIÓN ACTIVO //
              </span>
              {suggestedTask ? (
                <>
                  Condición ambiental óptima. Tarea sugerida:{' '}
                  <span className="font-semibold text-white">«{suggestedTask.title}»</span>.
                </>
              ) : (
                'Entorno en condición nominal sostenida para trabajo profundo.'
              )}
            </p>
          </div>
        </TactileCard>
      )}

      {paused && (
        <TactileCard
          hover={false}
          className="mb-4 border-white/[0.08] bg-[#0C0D10]/70"
          contentClassName="!flex-row items-center gap-3.5 !p-3.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/10 bg-white/[0.03]">
            <Icon name="user-x" className="h-4 w-4 text-white/40" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs leading-relaxed text-white/50">
              <span className="mr-2 font-semibold uppercase tracking-wider text-white/70 font-ndot">
                // MODO REPOSO // SIN PRESENCIA
              </span>
              Escritorio desocupado. Telemetría activa en pausa para conservación de energía.
            </p>
          </div>
        </TactileCard>
      )}

      {/* Bento Grid modular táctil equilibrado: Luz vertical, Ruido horizontal continuo */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:auto-rows-[225px] sm:gap-3.5 xl:grid-cols-4 xl:auto-rows-[215px] 2xl:auto-rows-[230px] xl:gap-3">
        {/* Módulo 01: Presencia / Radar ultrasónico (Col 1, Filas 1-2) */}
        <PresenceCard
          present={presence}
          distance={values.distancia}
          className="sm:col-span-1 sm:row-span-2 xl:col-span-1 xl:row-span-2 xl:col-start-1 xl:row-start-1"
        />

        {/* Módulo 05: Luz / Batería LED vertical Nothing (Col 2, Filas 1-2) */}
        <SensorCard
          sensorKey="luz"
          value={values.luz}
          history={history.luz}
          tall
          paused={paused}
          disabled={off('luz')}
          className="sm:col-span-1 sm:row-span-2 xl:col-span-1 xl:row-span-2 xl:col-start-2 xl:row-start-1"
        />

        {/* Módulo 06: Ruido / Osciloscopio acústico continuo tipo DAW (Cols 3-4, Fila 1) */}
        <SensorCard
          sensorKey="ruido"
          value={values.ruido}
          history={history.ruido}
          wide
          paused={paused}
          disabled={off('ruido')}
          className="sm:col-span-2 sm:row-span-1 xl:col-span-2 xl:row-span-1 xl:col-start-3 xl:row-start-1"
        />

        {/* Módulos secundarios 03 & 04: Temperatura y Humedad (Cols 3 y 4, Fila 2) */}
        <SensorCard
          sensorKey="temperatura"
          value={values.temperatura}
          history={history.temperatura}
          paused={paused}
          disabled={off('temperatura')}
          className="sm:col-span-1 sm:row-span-1 xl:col-span-1 xl:row-span-1 xl:col-start-3 xl:row-start-2"
        />
        <SensorCard
          sensorKey="humedad"
          value={values.humedad}
          temperature={values.temperatura}
          history={history.humedad}
          paused={paused}
          disabled={off('humedad')}
          className="sm:col-span-1 sm:row-span-1 xl:col-span-1 xl:row-span-1 xl:col-start-4 xl:row-start-2"
        />

        {/* Módulo 02: Calidad de Aire PM2.5 con gran pantalla (Cols 1-2, Filas 3-4) */}
        <SensorCard
          sensorKey="pm25"
          value={values.pm25}
          history={history.pm25}
          large
          paused={paused}
          disabled={off('pm25')}
          className="sm:col-span-2 sm:row-span-2 xl:col-span-2 xl:row-span-2 xl:col-start-1 xl:row-start-3"
        />

        {/* Módulo 07: Agente IA ambiental (Cols 3-4, Filas 3-4) */}
        <RecommendationsCard
          onOpenAssistant={onOpenAssistant}
          className="sm:col-span-2 sm:row-span-2 xl:col-span-2 xl:row-span-2 xl:col-start-3 xl:row-start-3"
        />
      </div>
    </>
  )
}
