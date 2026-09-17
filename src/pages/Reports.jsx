import { useState, useEffect, useMemo, useCallback } from 'react'
import PageHeader from '../components/PageHeader'
import NotConfigured from '../components/NotConfigured'
import ReportSummary from '../components/ReportSummary'
import Markdown from '../components/Markdown'
import { useSettings } from '../context/SettingsContext'
import { useTasks } from '../context/TasksContext'
import { getTimeseries } from '../lib/thingsboard'
import { WATCH_KEYS } from '../lib/sensors'
import { buildReport } from '../lib/report'
import { dayRange, weekRange, tasksInRange } from '../lib/tasks'
import { resolveModel } from '../lib/models'
import { summarizeReport } from '../lib/ai'

const PERIODS = [
  { id: 'today', label: 'Hoy', range: dayRange },
  { id: 'week', label: 'Esta semana', range: weekRange },
]

export default function Reports({ onNavigate }) {
  const { settings, isConfigured, ensureFreshToken } = useSettings()
  const { tasks, focusWindows } = useTasks()
  const [period, setPeriod] = useState('today')
  const [series, setSeries] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState('')
  const [summarizing, setSummarizing] = useState(false)

  const range = useMemo(
    () => PERIODS.find((p) => p.id === period).range(new Date()),
    [period]
  )

  useEffect(() => {
    if (!isConfigured) return
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        // Mismo cálculo de cubos que la página de Historial: el servidor agrega
        // a lo largo de toda la ventana en vez de devolver solo el final.
        const interval = Math.max(1000, Math.round((range.end - range.start) / 600))
        const data = await getTimeseries(
          settings.tbHost,
          await ensureFreshToken(),
          settings.deviceId,
          WATCH_KEYS,
          range.start,
          range.end,
          { agg: 'AVG', interval }
        )
        if (!cancelled) setSeries(data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
    // Se depende de los campos concretos, no del objeto `settings` entero: así
    // cambiar el tema o guardar un token nuevo no recarga toda la telemetría.
  }, [isConfigured, range, settings.tbHost, settings.deviceId, ensureFreshToken])

  // El resumen deja de corresponder al cambiar de período.
  useEffect(() => setSummary(''), [period])

  const report = useMemo(
    () =>
      buildReport({
        tasks: tasksInRange(tasks, range),
        allTasks: tasks,
        series,
        focusWindows,
        range,
        disabled: settings.disabledSensors || [],
      }),
    [tasks, series, focusWindows, range, settings.disabledSensors]
  )

  const requestSummary = useCallback(async () => {
    const active = resolveModel(settings)
    if (!active.apiKey) {
      setSummary(
        `Cumpliste el ${report.completion.percent} % de tus tareas (${report.completion.done} de ${report.completion.total}). ${report.pattern.headline}`
      )
      return
    }
    setSummarizing(true)
    try {
      setSummary(
        await summarizeReport({
          provider: active.provider,
          apiKey: active.apiKey,
          model: active.model,
          report,
        })
      )
    } catch {
      // Respaldo con las mismas cifras, sin depender del modelo.
      setSummary(
        `Cumpliste el ${report.completion.percent} % de tus tareas (${report.completion.done} de ${report.completion.total}). ${report.pattern.headline}`
      )
    } finally {
      setSummarizing(false)
    }
  }, [settings, report])

  if (!isConfigured) {
    return (
      <div>
        <PageHeader title="Reportes" subtitle="Conecta con ThingsBoard para ver tu rendimiento" />
        <NotConfigured onConfigure={() => onNavigate('settings')} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Reportes de Rendimiento" subtitle="Cumplimiento de tareas y calidad ambiental cruzada">
        <div className="flex gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              aria-pressed={period === p.id}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all ${
                period === p.id
                  ? 'border border-accent/40 bg-[#0F1013] text-white shadow-tactile-well font-bold'
                  : 'tactile-btn text-white/50 hover:text-white'
              }`}
            >
              {p.label.toUpperCase()}
            </button>
          ))}
        </div>
      </PageHeader>

      {error && (
        <div className="tactile-card border border-status-bad/30 bg-[#1A1114] px-5 py-4 font-mono text-xs text-status-bad">
          {error}
        </div>
      )}

      {loading ? (
        <div className="tactile-card h-48 animate-shimmer" />
      ) : (
        <ReportSummary report={report} />
      )}

      <div className="space-y-3">
        <button
          onClick={requestSummary}
          disabled={summarizing || loading}
          className="tactile-btn flex items-center gap-2 px-4 py-2 font-mono text-xs font-semibold text-accent hover:border-accent/40 disabled:opacity-40"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
          <span>{summarizing ? 'Analizando…' : 'Generar diagnóstico inteligente'}</span>
        </button>
        {summary && (
          <div className="tactile-card border border-white/[0.04] bg-[#141519] p-5 font-mono text-sm leading-relaxed text-white/85">
            <Markdown text={summary} />
          </div>
        )}
      </div>
    </div>
  )
}
