import TactileCard from './TactileCard'
import Icon from './Icon'

export default function NotConfigured({ onConfigure, message }) {
  return (
    <TactileCard
      index="00"
      title="DISPOSITIVO DESCONECTADO"
      statusText="OFFLINE"
      statusDot="#E52E2E"
      hover={false}
      className="mx-auto mt-12 flex max-w-lg flex-col items-center p-8 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-sm border border-white/10 bg-white/5">
        <Icon name="wifi-off" className="h-7 w-7 text-white/80" />
      </div>
      <h2 className="mt-4 font-mono text-base font-bold uppercase tracking-wider text-white">
        Conexión Requerida
      </h2>
      <p className="mt-2 font-mono text-xs leading-relaxed text-white/50">
        {message ||
          'Ingresa tus credenciales en Ajustes para autenticarte en ThingsBoard y habilitar la recepción de telemetría en tiempo real.'}
      </p>
      <button
        onClick={onConfigure}
        className="tactile-btn mt-6 border-accent/40 bg-accent px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-tactile hover:bg-accent-deep"
      >
        Configurar Conexión
      </button>
    </TactileCard>
  )
}
