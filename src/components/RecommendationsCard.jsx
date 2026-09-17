import { useState, useCallback } from 'react'
import TactileCard from './TactileCard'
import Icon from './Icon'
import Markdown from './Markdown'
import { useSettings } from '../context/SettingsContext'
import { useTelemetry } from '../context/TelemetryContext'
import { generateRecommendations } from '../lib/ai'
import { resolveModel } from '../lib/models'

export default function RecommendationsCard({ className = '', onOpenAssistant }) {
  const { settings } = useSettings()
  const { values, lastUpdate } = useTelemetry()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const active = resolveModel(settings)
  const hasKey = Boolean(active.apiKey)
  const hasData = lastUpdate > 0

  const run = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const out = await generateRecommendations({
        provider: active.provider,
        apiKey: active.apiKey,
        model: active.model,
        values,
        disabled: settings.disabledSensors || [],
      })
      setText(out)
    } catch (e) {
      setError(e.message || 'No se pudo generar la recomendación')
    } finally {
      setLoading(false)
    }
  }, [active.provider, active.apiKey, active.model, values, settings.disabledSensors])

  return (
    <TactileCard
      index="07"
      title="AGENTE IA AMBIENTAL"
      statusDot={loading ? '#FACC15' : hasKey ? '#FFFFFF' : '#71717A'}
      statusText={loading ? 'THINKING...' : hasKey ? 'ACTIVE' : 'NO API KEY'}
      className={`flex flex-col ${className}`}
      headerAction={
        <button
          onClick={run}
          disabled={loading || !hasKey || !hasData}
          className="tactile-btn flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono text-white/80 disabled:opacity-40"
        >
          <Icon name={loading ? 'loader' : 'refresh'} className={`h-3 w-3 ${loading ? 'animate-spin text-white' : ''}`} />
          <span>{loading ? 'Analizando…' : 'Consultar'}</span>
        </button>
      }
    >
      {/* Contenedor tipo pantalla LED incrustada */}
      <div className="tactile-well flex min-h-0 flex-1 flex-col overflow-y-auto p-3.5 text-sm" data-selectable>
        {!hasKey ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="font-mono text-xs text-white/40">
              CONFIGURA UNA API KEY EN AJUSTES PARA ACTIVAR EL AGENTE IA
            </span>
          </div>
        ) : !hasData ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="font-mono text-xs text-white/40">
              ESPERANDO LECTURAS DE SENSORES PARA GENERAR DIAGNÓSTICO
            </span>
          </div>
        ) : error ? (
          <p className="flex items-start gap-2 font-mono text-xs text-status-bad">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        ) : text ? (
          <Markdown text={text} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="font-mono text-xs text-white/45">
              PULSA [CONSULTAR] PARA EVALUAR TU CONFORT ACÚSTICO, TÉRMICO Y LUZ
            </span>
          </div>
        )}
      </div>

      <button
        onClick={onOpenAssistant}
        className="tactile-btn mt-3 flex items-center justify-center gap-2 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all hover:border-white/40 hover:bg-white/[0.04]"
      >
        <span className="nothing-dot" />
        <Icon name="bot" className="h-4 w-4 text-white" />
        <span>Abrir consola interactiva IA</span>
      </button>
    </TactileCard>
  )
}
