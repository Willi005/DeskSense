/**
 * Interruptor deslizante minimalista Nothing OS (monocromático de alto contraste).
 */
export default function Toggle({
  checked,
  onChange,
  disabled = false,
  'aria-label': ariaLabel,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        onChange?.(!checked)
      }}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 ease-in-out focus:outline-none ${
        checked
          ? 'border-white bg-white'
          : 'border-white/20 bg-white/[0.08] hover:border-white/40'
      } ${disabled ? 'cursor-not-allowed opacity-30' : ''}`}
    >
      {/* Knob deslizante de precisión */}
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full transition-transform duration-200 ease-in-out ${
          checked
            ? 'translate-x-6 bg-black'
            : 'translate-x-1 bg-white/60'
        }`}
      />
    </button>
  )
}
