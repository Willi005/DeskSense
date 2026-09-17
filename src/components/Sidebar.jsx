const NAV = [
  { id: 'dashboard', index: '01', label: 'Dashboard' },
  { id: 'history', index: '02', label: 'Historial' },
  { id: 'tasks', index: '03', label: 'Tareas' },
  { id: 'reports', index: '04', label: 'Reportes' },
  { id: 'assistant', index: '05', label: 'Asistente' },
  { id: 'appearance', index: '06', label: 'Apariencia' },
  { id: 'settings', index: '07', label: 'Ajustes' },
]

export default function Sidebar({ current, onNavigate }) {
  return (
    <aside className="flex w-[72px] shrink-0 flex-col items-center gap-2 border-r border-white/[0.06] bg-[#000000]/80 py-4 backdrop-blur-md lg:w-56 lg:items-stretch lg:px-4">
      <div className="hidden px-2 pb-3 font-mono text-[10px] tracking-widest text-white/30 uppercase lg:block">
        // NOTHING OS // RACK
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {NAV.map((item) => {
          const active = current === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex items-center justify-center gap-3 px-2 py-2 font-mono transition-colors duration-150 lg:justify-start ${
                active ? 'text-white' : 'text-white/40 hover:text-white/80'
              }`}
            >
              {/* Indicador lineal sutil Nothing para ítem activo */}
              {active && (
                <span className="absolute left-0 top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-white led-glow-glyph hidden lg:block" />
              )}

              <span
                className={`font-ndot text-xs font-bold transition-colors ${
                  active ? 'text-white' : 'text-white/30 group-hover:text-white/60'
                }`}
              >
                {item.index}
              </span>

              <span
                className={`hidden text-xs tracking-wider uppercase transition-colors lg:inline ${
                  active ? 'font-bold text-white' : 'font-medium text-white/40 group-hover:text-white/80'
                }`}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Módulo de microcontrolador minimalista Nothing OS */}
      <div className="relative mt-auto hidden rounded-sm border border-white/10 bg-[#0C0D10]/80 p-3 font-mono backdrop-blur-md lg:block overflow-hidden">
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
