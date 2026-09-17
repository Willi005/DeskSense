import { memo } from 'react'
import Icon from './Icon'
import { PRIORITY_LABELS, COMPLEXITY_LABELS } from '../lib/tasks'

const PRIORITY_COLORS = {
  high: '#FF5252',
  medium: '#FFB300',
  low: '#64748B',
}

function TaskItem({ task, onToggle, onEdit, onRemove }) {
  const done = task.status === 'done'
  const pColor = PRIORITY_COLORS[task.priority] || '#64748B'

  return (
    <li className="tactile-card flex items-center gap-3.5 rounded-2xl border border-white/[0.04] bg-[#141519] px-4 py-3 transition-all hover:border-white/[0.08]">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={done ? 'Marcar como pendiente' : 'Marcar como completada'}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${
          done
            ? 'border-status-good/60 bg-[#101A15] shadow-[0_0_8px_rgba(16,185,129,0.35)]'
            : 'border-white/15 bg-[#0F1013] hover:border-white/35'
        }`}
      >
        {done && <Icon name="check" className="h-4 w-4 text-status-good led-glow-green" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-medium ${done ? 'text-white/35 line-through' : 'text-white/90'}`}>
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-white/45">
          <span className="inline-flex items-center gap-1" style={{ color: pColor }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: pColor }} />
            <span>{PRIORITY_LABELS[task.priority]}</span>
          </span>
          <span aria-hidden className="text-white/20">//</span>
          <span>{COMPLEXITY_LABELS[task.complexity]}</span>
          {task.dueDate && (
            <>
              <span aria-hidden className="text-white/20">//</span>
              <span>{task.dueDate}</span>
            </>
          )}
          {task.estimatedMinutes && (
            <>
              <span aria-hidden className="text-white/20">//</span>
              <span>{task.estimatedMinutes} min</span>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => onEdit(task)}
        aria-label="Editar tarea"
        className="tactile-btn rounded-lg p-1.5 text-white/40 hover:text-white"
      >
        <Icon name="settings" className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => onRemove(task.id)}
        aria-label="Eliminar tarea"
        className="tactile-btn rounded-lg p-1.5 text-white/40 hover:text-status-bad"
      >
        <Icon name="trash" className="h-3.5 w-3.5" />
      </button>
    </li>
  )
}

export default memo(TaskItem)
