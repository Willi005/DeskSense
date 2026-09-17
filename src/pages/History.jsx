import { useState, useEffect, useCallback } from 'react'
import PageHeader from '../components/PageHeader'
import TactileCard from '../components/TactileCard'
import HistoryChart from '../components/HistoryChart'
import NotConfigured from '../components/NotConfigured'
import Icon from '../components/Icon'
import { useSettings } from '../context/SettingsContext'
import { getTimeseries } from '../lib/thingsboard'
import { TELEMETRY_KEYS, SENSORS, classify, LEVELS } from '../lib/sensors'

const PRESETS = [
  { id: '1h', label: '1 HORA', ms: 60 * 60 * 1000 },
  { id: '6h', label: '6 HORAS', ms: 6 * 60 * 60 * 1000 },
  { id: '24h', label: '24 HORAS', ms: 24 * 60 * 60 * 1000 },
  { id: '7d', label: '7 DÍAS', ms: 7 * 24 * 60 * 60 * 1000 },
  { id: '30d', label: '30 DÍAS', ms: 30 * 24 * 60 * 60 * 1000 },
]

const KEYS = TELEMETRY_KEYS.filter((k) => k !== 'distancia')

function toLocalInput(ts) {
  const d = new Date(ts)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function History({ onNavigate }) {
  const { settings, isConfigured, ensureFreshToken } = useSettings()
  const [preset, setPreset] = useState('24h')
  const [custom, setCustom] = useState(false)
  const [start, setStart] = useState(() => toLocalInput(Date.now() - 24 * 3600 * 1000))
  const [end, setEnd] = useState(() => toLocalInput(Date.now()))
  const [series, setSeries] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const range = useCallback(() => {
    if (custom) {
      return { startTs: new Date(start).getTime(), endTs: new Date(end).getTime() }
    }
    const p = PRESETS.find((x) => x.id === preset)
    const endTs = Date.now()
    return { startTs: endTs - p.ms, endTs }
  }, [custom, start, end, preset])

  const load = useCallback(async () => {
    if (!isConfigured) return
    setLoading(true)
    setError('')
    try {
      const { startTs, endTs } = range()
      const interval = Math.max(1000, Math.round((endTs - startTs) / 600))
      const data = await getTimeseries(
        settings.tbHost,
        await ensureFreshToken(),
        settings.deviceId,
        KEYS,
        startTs,
        endTs,
        { agg: 'AVG', interval }
      )
      const parsed = {}
      for (const key of KEYS) {
        parsed[key] = (data[key] || [])
          .map((p) => ({ ts: Number(p.ts), value: Number(p.value) }))
          .filter((p) => !Number.isNaN(p.value))
          .sort((a, b) => a.ts - b.ts)
      }
      setSeries(parsed)
    } catch (e) {
      setError(e.message || 'No se pudo cargar el historial')
    } finally {
      setLoading(false)
    }
  }, [isConfigured, range, settings, ensureFreshToken])

  useEffect(() => {
    if (isConfigured) load()
  }, [isConfigured, preset, custom, load])

  const spanDays = (() => {
    const { startTs, endTs } = range()
    return (endTs - startTs) / (24 * 3600 * 1000)
  })()

  if (!isConfigured) {
    return (
      <>
        <PageHeader title="Historial" subtitle="Evolución de las variables ambientales" />
        <NotConfigured onConfigure={() => onNavigate('settings')} />
      </>
    )
  }

  return (
    <>
      <PageHeader title="Historial de Telemetría" subtitle="Evolución de magnitudes físicas en el tiempo">
        <button
          onClick={load}
          disabled={loading}
          className="tactile-btn flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs text-white/80 disabled:opacity-40"
        >
          <Icon name={loading ? 'loader' : 'refresh'} className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-accent' : ''}`} />
          <span>Actualizar</span>
        </button>
      </PageHeader>

      {/* Selector de rango estilo panel de instrumentación */}
      <TactileCard hover={false} className="mb-5 !p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-accent uppercase tracking-wider mr-2">
              VENTANA TEMPORAL:
            </span>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setCustom(false)
                  setPreset(p.id)
                }}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all ${
                  !custom && preset === p.id
                    ? 'border border-accent/40 bg-[#0F1013] text-white shadow-tactile-well font-bold'
                    : 'tactile-btn text-white/50 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              onClick={() => setCustom(true)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all ${
                custom
                  ? 'border border-accent/40 bg-[#0F1013] text-white shadow-tactile-well font-bold'
                  : 'tactile-btn text-white/50 hover:text-white'
              }`}
            >
              <Icon name="calendar" className="h-3.5 w-3.5 text-accent" />
              <span>PERSONALIZADO</span>
            </button>
          </div>

          {custom && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-white/60">
              <input
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="rounded-lg border border-white/[0.08] bg-[#0F1013] px-2.5 py-1.5 text-white/85 outline-none focus:border-accent [color-scheme:dark]"
              />
              <span className="text-white/30">→</span>
              <input
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="rounded-lg border border-white/[0.08] bg-[#0F1013] px-2.5 py-1.5 text-white/85 outline-none focus:border-accent [color-scheme:dark]"
              />
              <button
                onClick={load}
                className="tactile-btn bg-accent/20 border-accent/40 px-3 py-1.5 font-mono text-xs font-semibold text-accent hover:bg-accent hover:text-white"
              >
                Aplicar
              </button>
            </div>
          )}
        </div>
      </TactileCard>

      {error && (
        <TactileCard hover={false} className="mb-5 flex items-center gap-2 border-status-bad/30 bg-[#191114] !p-4 font-mono text-xs text-status-bad">
          <Icon name="alert" className="h-4 w-4" />
          <span>{error}</span>
        </TactileCard>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {KEYS.map((key) => {
          const data = series[key] || []
          const last = data.length ? data[data.length - 1].value : null
          const color = last != null ? classify(key, last).color : LEVELS.unknown.color
          return (
            <HistoryChart
              key={key}
              sensorKey={key}
              data={data}
              color={color}
              spanDays={spanDays}
              loading={loading}
            />
          )
        })}
      </div>
    </>
  )
}
