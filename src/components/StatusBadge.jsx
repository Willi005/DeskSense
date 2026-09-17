import { memo } from 'react'

/**
 * Indicador de estado ambiental tipo micro-LED de hardware.
 * Combina un LED brillante con texto técnico en tipografía monospace.
 */
function StatusBadge({ level, label }) {
  const text = label ?? level?.label ?? ''
  const color = level?.color || '#FF6E00'

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-[#101114] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider"
      style={{
        color,
        borderColor: `${color}40`,
      }}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{
          backgroundColor: color,
          boxShadow: `0 0 6px ${color}99`,
        }}
      />
      <span>{text}</span>
    </span>
  )
}

export default memo(StatusBadge)
