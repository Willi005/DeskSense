import { useState, useRef, useEffect, useCallback } from 'react'
import PageHeader from '../components/PageHeader'
import TactileCard from '../components/TactileCard'
import Icon from '../components/Icon'
import Markdown from '../components/Markdown'
import ModelSelector from '../components/ModelSelector'
import { useSettings } from '../context/SettingsContext'
import { useTelemetry } from '../context/TelemetryContext'
import { chat } from '../lib/ai'
import { resolveModel } from '../lib/models'

const SUGGESTIONS = [
  '¿Cómo puedo mejorar la calidad del aire ahora mismo?',
  '¿La iluminación de mi escritorio es adecuada?',
  '¿Qué ajustes me recomiendas para concentrarme mejor?',
  'Resume el estado actual de mi entorno de trabajo.',
]

export default function Assistant() {
  const { settings } = useSettings()
  const { values, lastUpdate } = useTelemetry()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef(null)

  const active = resolveModel(settings)
  const hasKey = Boolean(active.apiKey)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  const send = useCallback(
    async (textArg) => {
      const content = (textArg ?? input).trim()
      if (!content || loading) return
      setError('')
      setInput('')
      const next = [...messages, { role: 'user', content }]
      setMessages(next)
      setLoading(true)
      try {
        const reply = await chat({
          provider: active.provider,
          apiKey: active.apiKey,
          model: active.model,
          values,
          messages: next,
          disabled: settings.disabledSensors || [],
        })
        setMessages((m) => [...m, { role: 'assistant', content: reply }])
      } catch (e) {
        setError(e.message || 'Error al contactar al asistente')
      } finally {
        setLoading(false)
      }
    },
    [input, loading, messages, active.provider, active.apiKey, active.model, values, settings.disabledSensors]
  )

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <>
      <PageHeader title="Consola Asistente IA" subtitle="Diálogo contextual alimentado por la telemetría en vivo">
        <ModelSelector />
      </PageHeader>

      <TactileCard
        index="05"
        title="CANAL DE INFERENCIA EN VIVO"
        statusDot={loading ? '#FACC15' : hasKey ? '#FFFFFF' : '#71717A'}
        statusText={loading ? 'THINKING...' : 'ONLINE'}
        hover={false}
        className="flex h-[calc(100vh-185px)] flex-col !p-0"
      >
        {/* Banner de telemetría inyectada */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.04] bg-[#111216] px-5 py-2.5 font-mono text-[11px] text-white/50">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>CONTEXTO AMBIENTAL:</span>
            <span className="text-white/80">{lastUpdate ? 'TELEMETRÍA EN VIVO' : 'SIN DATOS'}</span>
          </div>
          <span className="text-white/35">FEED DIRECTO</span>
        </div>

        {/* Mensajes */}
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5" data-selectable>
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-sm border border-white/10 bg-white/5">
                <Icon name="sparkles" className="h-7 w-7 text-white/80" />
              </span>
              <h3 className="mt-4 font-mono text-sm font-bold uppercase tracking-wider text-white">
                Consola Lista para Consultas
              </h3>
              <p className="mt-1 max-w-sm font-mono text-xs text-white/45">
                Pregúntame cómo optimizar tu entorno de trabajo. Considero en tiempo real todos tus sensores activos.
              </p>
              <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    disabled={!hasKey}
                    className="tactile-btn rounded-sm p-3 text-left font-mono text-xs text-white/70 hover:text-white disabled:opacity-40"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/10 bg-white/5">
                  <Icon name="bot" className="h-4 w-4 text-white/80" />
                </span>
              )}
              <div
                className={`max-w-[80%] rounded-sm p-3.5 font-mono text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'border border-white/20 bg-white/10 text-white'
                    : 'tactile-well text-white/90'
                }`}
              >
                {m.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                ) : (
                  <Markdown text={m.content} />
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/10 bg-white/5">
                <Icon name="bot" className="h-4 w-4 text-white/80 animate-pulse" />
              </span>
              <div className="tactile-well flex items-center gap-2 rounded-sm px-4 py-3">
                <span className="h-2 w-2 rounded-full bg-accent animate-ping" />
                <span className="font-mono text-xs text-accent">Procesando respuesta...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="shrink-0 border-t border-white/[0.04] bg-[#111216] p-4">
          {error && (
            <p className="mb-2 flex items-center gap-1.5 font-mono text-xs text-status-bad">
              <Icon name="alert" className="h-3.5 w-3.5" /> {error}
            </p>
          )}
          {!hasKey && (
            <p className="mb-2 font-mono text-xs text-status-moderate">
              // Configura la API key del modelo en Ajustes para enviar consultas.
            </p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              disabled={!hasKey || loading}
              placeholder="Escribe tu consulta o comando ambiental…"
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-sm border border-white/[0.08] bg-[#0F1013] px-4 py-3 font-mono text-xs text-white/90 placeholder-white/30 outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
            <button
              onClick={() => send()}
              disabled={!hasKey || loading || !input.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-white bg-white text-black transition-all hover:bg-white/80 disabled:opacity-30 disabled:border-white/20 disabled:bg-white/10 disabled:text-white/40"
            >
              <Icon name={loading ? 'loader' : 'send'} className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </TactileCard>
    </>
  )
}
