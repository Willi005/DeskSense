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
  'w-full rounded-sm border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-white/90 placeholder-white/30 outline-none transition-colors focus:border-white/40 focus:bg-white/[0.06]'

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
    setResult({ ok: true, message: 'Configuración guardada correctamente.' })
  }

  return (
    <div className="max-w-6xl space-y-8">
      <PageHeader title="Ajustes del Sistema" subtitle="Parámetros de broker ThingsBoard, inferencia IA y telemetría" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Columna 1: Broker ThingsBoard */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5 font-mono">
            <h2 className="text-xs font-bold uppercase tracking-widest text-white">
              // 01 BROKER THINGSBOARD
            </h2>
            <span className="text-[10px] text-white/40">MQTT / REST</span>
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
              className="tactile-btn flex w-full items-center justify-center gap-2 border-white/20 bg-white/10 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black disabled:opacity-40"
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
        </section>

        {/* Columna 2: Inferencia IA + Telemetría */}
        <section className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5 font-mono">
              <h2 className="text-xs font-bold uppercase tracking-widest text-white">
                // 02 MOTOR DE INFERENCIA IA
              </h2>
              <span className="text-[10px] text-white/40">LLM AGENT</span>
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

              <div
                onClick={() => setForm((f) => ({ ...f, alertsEnabled: f.alertsEnabled === false }))}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-sm border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
              >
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

              <div
                onClick={() => setForm((f) => ({ ...f, focusEnabled: f.focusEnabled === false }))}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-sm border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
              >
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
          </div>

          <div className="space-y-3 pt-2">
            <div className="border-b border-white/[0.08] pb-2.5 font-mono">
              <h2 className="text-xs font-bold uppercase tracking-widest text-white">
                // 03 TELEMETRÍA ESP32
              </h2>
            </div>
            <Field label="Token MQTT del Dispositivo" hint="Credencial del ESP32 en ThingsBoard.">
              <input className={inputCls} value={form.deviceAccessToken} onChange={set('deviceAccessToken')} data-selectable />
            </Field>
          </div>

          {result && (
            <div
              className={`flex items-start gap-2.5 rounded-sm border p-3.5 font-mono text-xs ${
                result.ok ? 'border-white/20 bg-white/5 text-white' : 'border-status-bad/40 bg-status-bad/10 text-status-bad'
              }`}
            >
              <Icon name={result.ok ? 'check' : 'alert'} className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{result.message}</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              className="tactile-btn flex-1 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black"
            >
              Guardar Configuración
            </button>
            {settings.jwt && settings.deviceId && (
              <button
                onClick={onConnected}
                className="tactile-btn flex-1 border-white/20 bg-white/10 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black"
              >
                Ir a Consola
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
