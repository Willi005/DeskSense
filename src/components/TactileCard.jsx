import { memo } from 'react'

/**
 * Contenedor modular de hardware tactil mate.
 * Proporciona el chasis fisico (.tactile-card) y la cabecera tecnica numerada
 * inspirada en el póster DeerFlow AIoT.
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
  children,
  ...props
}) {
  const hasHeader = Boolean(index || title || statusText || statusDot || headerAction)

  return (
    <Tag
      className={`tactile-card flex flex-col overflow-hidden ${
        hover ? 'tactile-card-hover' : ''
      } ${className}`}
      {...props}
    >
      {hasHeader && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.04] px-5 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {index && (
              <span className="font-mono text-[11px] font-bold tracking-wider text-accent">
                {index}
              </span>
            )}
            {title && (
              <span className="truncate font-mono text-[11px] font-medium tracking-wider text-white/75 uppercase">
                {title}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            {(statusText || statusDot) && (
              <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase text-white/55">
                {statusDot && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: typeof statusDot === 'string' ? statusDot : '#FFFFFF',
                      boxShadow: `0 0 6px ${typeof statusDot === 'string' ? statusDot : '#FFFFFF'}88`,
                    }}
                  />
                )}
                {statusText && <span>{statusText}</span>}
              </div>
            )}
          </div>
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col p-5">{children}</div>
    </Tag>
  )
}

export default memo(TactileCard)
