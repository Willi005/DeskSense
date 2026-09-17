import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { useSettings } from '../context/SettingsContext'
import { resolveModel } from '../lib/models'
import { parseTask, parseTaskFromAudio } from '../lib/ai'
import { startRecording } from '../lib/voice'
import { toDateKey } from '../lib/tasks'

// Distingue las causas de fallo de la voz. Cada una se arregla en un sitio
// distinto, así que colapsarlas en un único mensaje deja a la persona sin saber
// dónde mirar. El caso del saldo es real y frecuente: los modelos cobran el
// audio aparte y exigen un mínimo de crédito.
function describeVoiceError(err) {
  const detalle = String(err?.message || '')
  if (detalle.includes('sin-clave')) {
    return 'Falta la API key del modelo. Configúrala en Configuración.'
  }
  if (detalle.includes('requiere un modelo de OpenRouter')) {
    return 'La voz necesita un modelo de OpenRouter. Cámbialo en el selector.'
  }
  if (detalle.includes('402')) {
    return 'Tu cuenta de OpenRouter no tiene saldo suficiente para audio.'
  }
  if (detalle.includes('401') || detalle.includes('403')) {
    return 'La API key fue rechazada. Revísala en Configuración.'
  }
  if (detalle.includes('sin-transcripcion')) {
    return 'No se entendió el dictado. Inténtalo de nuevo o escribe la tarea.'
  }
  return 'No se pudo procesar el audio. Escribe la tarea.'
}

export default function TaskComposer({ onCreate }) {
  const { settings } = useSettings()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const recorderRef = useRef(null)
  const [recording, setRecording] = useState(false)
  const [voiceError, setVoiceError] = useState('')

  async function toggleRecording() {
    setVoiceError('')

    if (!recording) {
      try {
        recorderRef.current = await startRecording()
        setRecording(true)
      } catch {
        setVoiceError('No se pudo acceder al micrófono. Escribe la tarea.')
      }
      return
    }

    setRecording(false)
    setBusy(true)
    try {
      const wavBase64 = await recorderRef.current.stop()
      const active = resolveModel(settings)
      if (!active.apiKey) throw new Error('sin-clave')
      const fields = await parseTaskFromAudio({
        provider: active.provider,
        apiKey: active.apiKey,
        model: active.model,
        wavBase64,
        today: toDateKey(),
      })
      if (!fields.title) throw new Error('sin-transcripcion')
      onCreate({ ...fields, source: 'voice' })
    } catch (err) {
      // Nada se pierde: la persona puede escribir la tarea a continuación. Pero
      // el motivo importa: decir "no se entendió el audio" cuando el problema es
      // la cuenta manda a buscar el fallo donde no está.
      setVoiceError(describeVoiceError(err))
    } finally {
      recorderRef.current = null
      setBusy(false)
    }
  }

  useEffect(() => () => recorderRef.current?.cancel?.(), [])

  async function submit(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || busy) return

    setBusy(true)
    const today = toDateKey()
    const active = resolveModel(settings)

    let fields
    if (active.apiKey) {
      try {
        fields = await parseTask({
          provider: active.provider,
          apiKey: active.apiKey,
          model: active.model,
          input: text,
          today,
        })
      } catch {
        fields = null
      }
    }
    // Sin API key o ante cualquier fallo, la tarea se crea igual con el texto tal cual.
    onCreate({ ...(fields || { title: text, dueDate: today }), source: 'text' })

    setInput('')
    setBusy(false)
  }

  return (
    <div>
      <form onSubmit={submit} className="tactile-card flex items-center gap-2 rounded-2xl border border-white/[0.05] bg-[#141519] px-4 py-3">
        <Icon name="sparkles" className="h-5 w-5 shrink-0 text-accent" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe una tarea: «mañana terminar informe, alta prioridad, 2 horas»"
          aria-label="Nueva tarea"
          className="min-w-0 flex-1 bg-transparent font-mono text-xs text-white/90 outline-none placeholder:text-white/35"
        />
        <button
          type="button"
          onClick={toggleRecording}
          disabled={busy && !recording}
          aria-label={recording ? 'Detener grabación' : 'Dictar tarea'}
          className={`tactile-btn flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
            recording ? 'border-status-bad/50 bg-status-bad/20 text-status-bad animate-pulse' : 'text-white/50 hover:text-white'
          }`}
        >
          <Icon name="mic" className="h-4 w-4" />
        </button>
        <button
          type="submit"
          disabled={!input.trim() || busy}
          className="tactile-btn px-3 py-1.5 font-mono text-xs font-semibold text-accent hover:border-accent/40 disabled:opacity-40"
        >
          {busy ? 'Interpretando…' : 'Agregar'}
        </button>
      </form>
      {voiceError && <p className="px-1 pt-1 font-mono text-xs text-status-bad">{voiceError}</p>}
    </div>
  )
}
