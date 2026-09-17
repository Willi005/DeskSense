/**
 * Interruptor táctil de hardware (estilo switch basculante / rocker switch).
 */
export default function Toggle({ checked, onChange, 'aria-label': ariaLabel }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full border border-white/[0.06] transition-all duration-200 ${
        checked ? 'bg-[#15161A] shadow-tactile-well border-accent/40' : 'bg-[#0F1013]'
      }`}
    >
      {/* Knob táctil con micro-LED */}
      <span
        className={`absolute left-0.5 top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full transition-transform duration-200 ${
          checked ? 'translate-x-5 bg-accent shadow-[0_0_8px_rgba(255,110,0,0.6)]' : 'translate-x-0 bg-[#2D3038]'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            checked ? 'bg-white' : 'bg-[#18191E]'
          }`}
        />
      </span>
    </button>
  )
}
