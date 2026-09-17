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
      className={`relative h-6 w-11 shrink-0 rounded-full border border-white/[0.08] transition-all duration-200 ${
        checked ? 'bg-[#0C0D10] shadow-tactile-well border-white/30' : 'bg-[#060709]'
      }`}
    >
      {/* Knob táctil con micro-LED blanco */}
      <span
        className={`absolute left-0.5 top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full transition-transform duration-200 ${
          checked ? 'translate-x-5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.75)]' : 'translate-x-0 bg-[#27272A]'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            checked ? 'bg-black' : 'bg-[#18191E]'
          }`}
        />
      </span>
    </button>
  )
}
