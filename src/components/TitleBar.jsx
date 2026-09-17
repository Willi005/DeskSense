import Icon from './Icon'
import { useTelemetry } from '../context/TelemetryContext'
import logoDark from '../assets/logo-dark.svg'

const STATUS_META = {
  open: { label: 'All systems operational', color: '#FFFFFF', dotClass: 'led-glow-white animate-pulse' },
  connecting: { label: 'Connecting to broker…', color: '#FACC15', dotClass: 'animate-pulse' },
  closed: { label: 'Broker offline', color: '#EF4444', dotClass: '' },
  error: { label: 'Connection error', color: '#EF4444', dotClass: '' },
  idle: { label: 'Awaiting configuration', color: '#71717A', dotClass: '' },
}

function WinButton({ name, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`no-drag flex h-7 w-9 items-center justify-center rounded-lg font-mono text-white/50 transition-all ${
        danger ? 'hover:bg-red-500/80 hover:text-white' : 'hover:bg-white/10 hover:text-white'
      }`}
    >
      <Icon name={name} className="h-3 w-3" />
    </button>
  )
}

export default function TitleBar() {
  const { status, lastUpdate } = useTelemetry()
  const meta = STATUS_META[status] || STATUS_META.idle
  const api = typeof window !== 'undefined' ? window.electronAPI : null

  return (
    <header className="drag-region flex h-11 shrink-0 items-center justify-between border-b border-white/[0.05] bg-[#08090C]/80 px-4 backdrop-blur-md">
      {/* Lado izquierdo: Marca técnica del sistema */}
      <div className="flex min-w-0 items-center gap-2.5">
        <img
          src={logoDark}
          alt="DeskSense"
          draggable={false}
          className="h-5 w-5 shrink-0 rounded-[5px]"
        />
        <div className="flex items-center gap-2 font-mono">
          <span className="text-xs font-bold tracking-wider text-white">
            DESKSENSE
          </span>
          <span className="text-[10px] tracking-widest text-white/50">
            // AIOT WORKSPACE
          </span>
          <span className="hidden text-[10px] text-white/30 md:inline">
            [v1.2.1]
          </span>
        </div>
      </div>

      {/* Centro/Derecha: Estado del sistema estilo DeerFlow póster */}
      <div className="flex shrink-0 items-center gap-3">
        <div
          className="no-drag flex items-center gap-2 rounded-full border border-white/[0.06] bg-[#15161A] px-3 py-1 font-mono text-[11px] tracking-wide text-white/75"
          title={lastUpdate ? `Última lectura: ${new Date(lastUpdate).toLocaleString('es-CL')}` : ''}
        >
          <span
            className={`h-2 w-2 rounded-full ${meta.dotClass}`}
            style={{ backgroundColor: meta.color }}
          />
          <span className="hidden sm:inline font-medium">{meta.label}</span>
        </div>

        {api && api.platform !== 'darwin' && (
          <div className="flex items-center gap-0.5 ml-2 border-l border-white/[0.05] pl-2">
            <WinButton name="minus" onClick={() => api.minimize()} />
            <WinButton name="square" onClick={() => api.maximize()} />
            <WinButton name="x" onClick={() => api.close()} danger />
          </div>
        )}
      </div>
    </header>
  )
}
