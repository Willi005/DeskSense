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
    <aside className="flex w-[72px] shrink-0 flex-col items-center gap-2 border-r border-white/[0.06] bg-[#000000]/80 py-4 backdrop-blur-md lg:w-56 lg:items-stretch lg:px-3">
      <div className="hidden px-2 pb-2 font-mono text-[10px] tracking-widest text-white/30 uppercase lg:block">
        // NOTHING OS // RACK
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
                  ? 'border border-white/30 bg-[#000000] text-white shadow-tactile-well'
                  : 'tactile-btn text-white/45 hover:text-white/90'
              }`}
            >
              {/* Micro-segmento Glyph activo en blanco puro */}
              {active && (
                <span className="absolute left-1 top-1/2 h-3.5 w-1 -translate-y-1/2 rounded-full bg-white led-glow-glyph hidden lg:block" />
              )}

              <span className={`font-ndot text-xs font-bold ${active ? 'text-white' : 'text-white/30 group-hover:text-white/60'}`}>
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

      {/* Módulo de microcontrolador transparente Nothing OS */}
      <div className="relative mt-auto hidden rounded-xl border border-white/10 bg-[#0C0D10]/80 p-3 font-mono backdrop-blur-md lg:block overflow-hidden">
        {/* Micro-tornillos de esquinas */}
        <span className="glyph-screw !top-1.5 !left-1.5" />
        <span className="glyph-screw !top-1.5 !right-1.5" />
        <span className="glyph-screw !bottom-1.5 !left-1.5" />
        <span className="glyph-screw !bottom-1.5 !right-1.5" />

        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-white led-glow-glyph animate-pulse" />
            <span className="font-ndot tracking-wider">ESP32-WROOM</span>
          </div>
          <span className="text-[8px] text-white/30 tracking-widest font-mono">240MHz</span>
        </div>
        <div className="mt-1.5 px-1 border-t border-white/[0.05] pt-1.5 text-[9px] leading-relaxed text-white/40 font-mono">
          <div className="flex justify-between">
            <span>ARCH:</span>
            <span className="text-white/60">XTENSA LX6</span>
          </div>
          <div className="flex justify-between">
            <span>LINK:</span>
            <span className="text-white/60">MQTT // WS</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
