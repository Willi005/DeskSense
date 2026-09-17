import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import TactileCard from '../components/TactileCard'
import Icon from '../components/Icon'
import { useSettings } from '../context/SettingsContext'
import ModelSelector from '../components/ModelSelector'
import Toggle from '../components/Toggle'

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[11px] font-medium tracking-wide uppercase text-white/60">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block font-mono text-[10px] text-white/35">{hint}</span>}
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-white/[0.08] bg-[#0F1013] px-3.5 py-2 font-mono text-xs text-white/90 placeholder-white/30 outline-none transition-colors focus:border-accent shadow-tactile-well'

function SecretInput({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${inputCls} pr-12`}
        autoComplete="off"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="tactile-btn absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 font-mono text-[10px] text-white/50 hover:text-white"
      >
        {show ? 'OCULTAR' : 'VER'}
      </button>
    </div>
  )
}

export default function Settings({ onConnected }) {
  const { settings, update, connect } = useSettings()
  const [form, setForm] = useState(settings)
  const [connecting, setConnecting] = useState(false)
  const [result, setResult] = useState(null)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleConnect = async () => {
    setConnecting(true)
    setResult(null)
    try {
      const { token, deviceId, error } = await connect({
        tbHost: form.tbHost,
        tbUsername: form.tbUsername,
        tbPassword: form.tbPassword,
        deviceName: form.deviceName,
      })
      setForm((f) => ({ ...f, jwt: token, deviceId }))
      if (deviceId) {
        setResult({ ok: true, message: 'Conexión exitosa. Dispositivo encontrado y telemetría activa.' })
      } else {
        setResult({
          ok: false,
          message: `Autenticación correcta, pero ${error} Puedes pegar el Device ID manualmente y pulsar Guardar.`,
        })
      }
    } catch (e) {
      setResult({ ok: false, message: e.message || 'Error de conexión' })
    } finally {
      setConnecting(false)
    }
  }

  const handleSave = () => {
    update({ ...form, aiModelId: settings.aiModelId })
    setResult({ ok: true, message: 'Configuración de chasis guardada.' })
  }

  return (
    <>
      <PageHeader title="Ajustes del Sistema" subtitle="Parámetros de broker ThingsBoard, inferencia IA y telemetría" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* ThingsBoard */}
        <TactileCard index="01" title="BROKER THINGSBOARD" hover={false} className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20">
              <Icon name="wifi" className="h-4 w-4 text-accent" />
            </span>
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white">Servidor MQTT / REST</h3>
              <p className="font-mono text-[10px] text-white/45">Recepción de telemetría del ESP32</p>
            </div>
          </div>

          <div className="space-y-3.5">
            <Field label="Host / Servidor">
              <input className={inputCls} value={form.tbHost} onChange={set('tbHost')} placeholder="http://200.13.5.20:8080" />
            </Field>
            <Field label="Usuario">
              <input className={inputCls} value={form.tbUsername} onChange={set('tbUsername')} autoComplete="username" placeholder="usuario@correo.cl" />
            </Field>
            <Field label="Contraseña">
              <SecretInput value={form.tbPassword} onChange={set('tbPassword')} placeholder="••••••••" />
            </Field>
            <Field label="Dispositivo Target">
              <input className={inputCls} value={form.deviceName} onChange={set('deviceName')} placeholder="monitoreo-escritorio" />
            </Field>

            <button
              onClick={handleConnect}
              disabled={connecting || !form.tbPassword}
              className="tactile-btn flex w-full items-center justify-center gap-2 border-accent/40 bg-[#141519] py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:bg-accent hover:text-white disabled:opacity-40"
            >
              <Icon name={connecting ? 'loader' : 'key'} className={`h-3.5 w-3.5 ${connecting ? 'animate-spin' : ''}`} />
              <span>{connecting ? 'Conectando…' : 'Autenticar y Obtener Token'}</span>
            </button>

            <Field label="JWT Token" hint="Se resuelve automáticamente al autenticar.">
              <textarea
                className={`${inputCls} h-16 resize-none`}
                value={form.jwt}
                onChange={set('jwt')}
                placeholder="Token de sesión activo"
                data-selectable
              />
            </Field>

            <Field label="Device ID (UUID)">
              <input className={inputCls} value={form.deviceId} onChange={set('deviceId')} placeholder="UUID del dispositivo" data-selectable />
            </Field>
          </div>
        </TactileCard>

        {/* Asistente IA + Configuración local */}
        <div className="space-y-4">
          <TactileCard index="02" title="MOTOR DE INFERENCIA IA" hover={false} className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20">
                <Icon name="sparkles" className="h-4 w-4 text-accent" />
              </span>
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white">Asistente y Parseo</h3>
                <p className="font-mono text-[10px] text-white/45">Modelos LLM para tareas y confort ambiental</p>
              </div>
            </div>

            <div className="space-y-3.5">
              <Field label="Modelo Activo">
                <ModelSelector block />
              </Field>
              <Field label="API Key OpenRouter" hint="Requerido para Gemini, GPT y parseo de voz.">
                <SecretInput value={form.openrouterApiKey} onChange={set('openrouterApiKey')} placeholder="sk-or-v1-…" />
              </Field>
              <Field label="API Key Anthropic" hint="Para modelos Claude. Comunicación directa cifrada.">
                <SecretInput value={form.anthropicApiKey} onChange={set('anthropicApiKey')} placeholder="sk-ant-…" />
              </Field>

              <div className="tactile-well flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-white/85 uppercase">Alertas Automáticas</p>
                  <p className="mt-0.5 font-mono text-[10px] text-white/40">
                    Notificaciones con diagnóstico IA al superar umbrales críticos.
                  </p>
                </div>
                <Toggle
                  checked={form.alertsEnabled !== false}
                  onChange={() => setForm((f) => ({ ...f, alertsEnabled: f.alertsEnabled === false }))}
                />
              </div>

              <div className="tactile-well flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-white/85 uppercase">Ventanas de Concentración</p>
                  <p className="mt-0.5 font-mono text-[10px] text-white/40">
                    Detección de 10 min en condiciones óptimas para sugerir tareas.
                  </p>
                </div>
                <Toggle
                  checked={form.focusEnabled !== false}
                  onChange={() => setForm((f) => ({ ...f, focusEnabled: f.focusEnabled === false }))}
                />
              </div>
            </div>
          </TactileCard>

          <TactileCard index="03" title="TELEMETRÍA ESP32" hover={false} className="p-4">
            <Field label="Token MQTT del Dispositivo" hint="Credencial del ESP32 en ThingsBoard.">
              <input className={inputCls} value={form.deviceAccessToken} onChange={set('deviceAccessToken')} data-selectable />
            </Field>
          </TactileCard>

          {result && (
            <TactileCard
              hover={false}
              className={`flex items-start gap-2.5 p-3.5 font-mono text-xs ${
                result.ok ? 'border-status-good/40 bg-[#101915] text-status-good' : 'border-status-bad/40 bg-[#1A1114] text-status-bad'
              }`}
            >
              <Icon name={result.ok ? 'check' : 'alert'} className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{result.message}</span>
            </TactileCard>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="tactile-btn flex-1 py-2.5 font-mono text-xs font-semibold text-white/85 hover:text-white"
            >
              Guardar Configuración
            </button>
            {settings.jwt && settings.deviceId && (
              <button
                onClick={onConnected}
                className="tactile-btn flex-1 border-accent/40 bg-accent/20 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:bg-accent hover:text-white"
              >
                Ir a Consola
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
