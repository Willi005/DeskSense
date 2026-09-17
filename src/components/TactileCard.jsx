import { memo } from 'react'

/**
 * Contenedor modular de hardware Nothing (R) con estética transparente.
 * Incorpora micro-tornillos mecánicos en las 4 esquinas, serigrafía técnica
 * en tipografía dot-matrix NDot y trazas de circuito PCB integradas.
 */
function TactileCard({
  as: Tag = 'div',
  index,
  title,
  statusDot,
  statusText,
  hover = true,
  className = '',
  headerAction,
  screws = true,
  children,
  ...props
}) {
  const hasHeader = Boolean(index || title || statusText || statusDot || headerAction)

  return (
    <Tag
      className={`glyph-card relative flex flex-col overflow-hidden ${
        hover ? 'glyph-card-hover' : ''
      } ${className}`}
      {...props}
    >
      {/* Micro-tornillos mecánicos en las 4 esquinas */}
      {screws && (
        <>
          <span className="glyph-screw pointer-events-none absolute left-3 top-3 z-10 opacity-75" />
          <span className="glyph-screw pointer-events-none absolute right-3 top-3 z-10 opacity-75" />
          <span className="glyph-screw pointer-events-none absolute bottom-3 left-3 z-10 opacity-75" />
          <span className="glyph-screw pointer-events-none absolute bottom-3 right-3 z-10 opacity-75" />
        </>
      )}

      {/* Trazas vectoriales de PCB sutiles en el fondo del cristal ahumado */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M 0 35 L 45 35 L 60 50 L 140 50" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
        <circle cx="45" cy="35" r="1.5" fill="#FFFFFF" />
        <circle cx="140" cy="50" r="1.5" fill="#FFFFFF" />
        <path d="M 25 120 L 70 120 L 85 105 L 180 105" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
        <circle cx="70" cy="120" r="1.5" fill="#FFFFFF" />
      </svg>

      {hasHeader && (
        <div className="relative z-10 flex shrink-0 items-center justify-between gap-1.5 border-b border-white/[0.05] px-6 py-2">
          <div className="flex min-w-0 items-center gap-1.5 font-mono">
            {index && (
              <span className="shrink-0 whitespace-nowrap text-[10px] font-bold tracking-wider text-white/90">
                (DS-{index})
              </span>
            )}
            {title && (
              <span className="truncate text-[10px] font-medium tracking-wider text-white/70 uppercase">
                // {title}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {headerAction}
            {(statusText || statusDot) && (
              <div className="flex items-center gap-1 font-mono text-[9px] tracking-wider uppercase text-white/55 shrink-0 whitespace-nowrap">
                {statusDot && (
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: typeof statusDot === 'string' ? statusDot : '#FFFFFF',
                      boxShadow:
                        statusDot === '#E52E2E'
                          ? '0 0 6px rgba(229, 46, 46, 0.9)'
                          : `0 0 5px ${typeof statusDot === 'string' ? statusDot : '#FFFFFF'}88`,
                    }}
                  />
                )}
                {statusText && <span>{statusText}</span>}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="relative z-10 flex min-h-0 flex-1 flex-col p-5">{children}</div>
    </Tag>
  )
}

export default memo(TactileCard)
