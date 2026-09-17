import { useState, useEffect, useRef } from 'react'
import { PRIORITY_LABELS, COMPLEXITY_LABELS, toDateKey } from '../lib/tasks'

// Mismas clases que `inputCls` de Settings.jsx, para que los controles del
// diálogo no desentonen con el resto de la aplicación.
const FIELD =
  'w-full rounded-sm border border-white/15 bg-[#08090C] px-3.5 py-2 font-mono text-xs text-white/90 placeholder:text-white/30 outline-none transition-colors focus:border-white/50 focus:bg-white/[0.03]'

export default function TaskFormDialog({ task, onSave, onClose }) {
  const dialogRef = useRef(null)
  const [form, setForm] = useState({
    title: task?.title || '',
    dueDate: task ? task.dueDate || '' : toDateKey(),
    priority: task?.priority || 'medium',
    complexity: task?.complexity || 'shallow',
    estimatedMinutes: task?.estimatedMinutes ?? '',
  })

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) return
    onSave({
      ...form,
      title: form.title.trim(),
      dueDate: form.dueDate || null,
      estimatedMinutes: form.estimatedMinutes === '' ? null : Number(form.estimatedMinutes),
      source: 'form',
    })
  }

  useEffect(() => {
    const previouslyFocused = document.activeElement

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const items = dialogRef.current.querySelectorAll(
        'input:not([disabled]), select:not([disabled]), button:not([disabled])'
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={task ? 'Editar tarea' : 'Nueva tarea'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <form
        ref={dialogRef}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="glyph-card relative w-full max-w-md space-y-4 rounded-sm border border-white/15 bg-[#0C0D10] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-white">
            // TAREA // {task ? 'EDITAR' : 'NUEVA'}
          </h2>
          <span className="nothing-dot" />
        </div>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">Título</span>
          <input
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            autoFocus
            className={FIELD}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">Fecha objetivo</span>
          <input
            type="date"
            value={form.dueDate || ''}
            onChange={(e) => set('dueDate', e.target.value)}
            className={FIELD}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">Prioridad</span>
            <select
              value={form.priority}
              onChange={(e) => set('priority', e.target.value)}
              className={FIELD}
            >
              {Object.entries(PRIORITY_LABELS).map(([id, label]) => (
                <option key={id} value={id} className="bg-[#0C0D10] text-white">{label}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">Complejidad</span>
            <select
              value={form.complexity}
              onChange={(e) => set('complexity', e.target.value)}
              className={FIELD}
            >
              {Object.entries(COMPLEXITY_LABELS).map(([id, label]) => (
                <option key={id} value={id} className="bg-[#0C0D10] text-white">{label}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">Minutos estimados (opcional)</span>
          <input
            type="number"
            min="0"
            value={form.estimatedMinutes}
            onChange={(e) => set('estimatedMinutes', e.target.value)}
            className={FIELD}
          />
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn rounded-sm px-4 py-2 font-mono text-xs uppercase tracking-wider text-white/50 transition-colors hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!form.title.trim()}
            className="tactile-btn rounded-sm border border-white/30 bg-white/10 px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all hover:border-white/60 hover:bg-white/20 active:scale-[0.98] disabled:opacity-30"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  )
}
