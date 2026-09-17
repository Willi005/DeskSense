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
  contentClassName = '',
  headerAction,
  screws = true,
  children,
  ...props
}) {
  const hasHeader = Boolean(index || title || statusText || statusDot || headerAction)

  return (
    <Tag
      className={`glyph-card relative flex min-w-0 flex-col overflow-hidden ${
        hover ? 'glyph-card-hover' : ''
      } ${className}`}
      {...props}
    >
      {hasHeader && (
        <div className="relative z-10 flex shrink-0 items-center justify-between gap-1.5 border-b border-white/[0.06] px-5 py-2">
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

      <div className={`relative z-10 flex min-h-0 flex-1 flex-col p-5 ${contentClassName}`}>{children}</div>
    </Tag>
  )
}

export default memo(TactileCard)
