import Icon from './Icon'

const NAV = [
  { id: 'dashboard', index: '01', label: 'Dashboard', icon: 'dashboard' },
  { id: 'history', index: '02', label: 'Historial', icon: 'history' },
  { id: 'tasks', index: '03', label: 'Tareas', icon: 'check-square' },
  { id: 'reports', index: '04', label: 'Reportes', icon: 'bar-chart' },
  { id: 'assistant', index: '05', label: 'Asistente', icon: 'sparkles' },
  { id: 'appearance', index: '06', label: 'Apariencia', icon: 'palette' },
  { id: 'settings', index: '07', label: 'Ajustes', icon: 'settings' },
]

export default function Sidebar({ current, onNavigate }) {
  return (
    <aside className="flex w-[72px] shrink-0 flex-col items-center gap-2 border-r border-white/[0.04] bg-[#0E0F12]/60 py-4 backdrop-blur-sm lg:w-56 lg:items-stretch lg:px-3">
      <div className="hidden px-2 pb-2 font-mono text-[10px] tracking-widest text-white/30 uppercase lg:block">
        // RACK DE CONTROL
      </div>

      <nav className="flex flex-1 flex-col gap-1.5">
        {NAV.map((item) => {
          const active = current === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-mono transition-all duration-150 lg:px-3.5 ${
                active
                  ? 'border border-white/30 bg-[#060709] text-white shadow-tactile-well'
                  : 'tactile-btn text-white/45 hover:text-white/90'
              }`}
            >
              {/* Micro-LED de rack activo en blanco */}
              {active && (
                <span className="absolute left-1.5 top-1/2 h-2.5 w-1 -translate-y-1/2 rounded-full bg-white led-glow-white hidden lg:block" />
              )}

              <span className={`text-[11px] font-bold ${active ? 'text-white' : 'text-white/30 group-hover:text-white/60'}`}>
                {item.index}
              </span>

              <Icon
                name={item.icon}
                className={`h-4 w-4 shrink-0 transition-colors ${
                  active ? 'text-white' : 'text-white/45 group-hover:text-white/80'
                }`}
              />
              <span className="hidden text-xs font-medium tracking-wide uppercase lg:inline">
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Diagnóstico técnico de chasis en el pie */}
      <div className="mt-auto hidden rounded-xl border border-white/[0.05] bg-[#0C0D10] p-3 font-mono lg:block">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-white/85">
          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
          <span>ESP32-WROOM-32X</span>
        </div>
        <p className="mt-1 text-[9px] leading-tight text-white/40">
          MQTT 200.13.5.20:8080
          <br />
          WS // LATEST_TELEMETRY
        </p>
      </div>
    </aside>
  )
}
