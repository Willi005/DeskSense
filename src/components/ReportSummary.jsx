import { memo } from 'react'
import { LEVELS } from '../lib/sensors'

function indexLevel(index) {
  if (index == null) return LEVELS.unknown
  if (index >= 84) return LEVELS.good
  if (index >= 50) return LEVELS.moderate
  if (index >= 17) return LEVELS.bad
  return LEVELS.severe
}

function StatCard({ index, label, value, caption, color }) {
  return (
    <div className="tactile-card flex flex-col justify-between p-5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">{label}</span>
        {index && <span className="font-mono text-[10px] font-bold text-accent">{index}</span>}
      </div>
      <p
        className="font-matrix mt-3 text-3xl font-bold tracking-tight text-white"
        style={color ? { color } : undefined}
      >
        {value}
      </p>
      {caption && <p className="mt-1 font-mono text-[11px] text-white/45">{caption}</p>}
    </div>
  )
}

function ReportSummary({ report }) {
  const { completion, environment, focus, pattern } = report
  const level = indexLevel(environment.index)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          index="01"
          label="Tasa Cumplimiento"
          value={`${completion.percent}%`}
          caption={`${completion.done} de ${completion.total} tareas`}
        />
        <StatCard
          index="02"
          label="Índice de Entorno"
          value={environment.index == null ? '—' : environment.index}
          caption={level.label}
          color={environment.index == null ? undefined : level.color}
        />
        <StatCard
          index="03"
          label="Ventanas de Enfoque"
          value={focus.count}
          caption={`${focus.totalMinutes} min totales en óptimo`}
        />
      </div>

      <div className="tactile-card border border-white/[0.04] bg-[#141519] p-5">
        <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2 font-mono text-xs font-semibold text-accent uppercase tracking-wider">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span>// APROVECHAMIENTO DEL ENFOQUE</span>
        </div>
        <p className="mt-3 font-mono text-sm leading-relaxed text-white/85">{focus.headline}</p>
        <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/35">
          Relaciona cada ventana de concentración con la tarea profunda que se sugirió en
          ella. Que la tarea acabara completándose no implica que la ventana fuera la causa.
        </p>
      </div>

      <div className="tactile-card border border-white/[0.04] bg-[#141519] p-5">
        <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2 font-mono text-xs font-semibold text-accent uppercase tracking-wider">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span>// PATRÓN OBSERVADO</span>
        </div>
        <p className="mt-3 font-mono text-sm leading-relaxed text-white/85">{pattern.headline}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(pattern.byLevel || {}).map(([lvlKey, count]) => {
            const lvl = LEVELS[lvlKey] || LEVELS.unknown
            return (
              <span
                key={lvlKey}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.05] bg-[#0F1013] px-2.5 py-1 font-mono text-xs text-white/70"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lvl.color }} />
                <span>{lvl.label}: {count}</span>
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default memo(ReportSummary)
