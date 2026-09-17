import { memo, useId } from 'react'
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip } from 'recharts'
import ChartTooltip from './ChartTooltip'

// Compact sparkline-style area/line chart for dashboard cards.
// Transparent background with subtle Nothing OS gradient and precision line.
function MiniChart({ data, color = '#FFFFFF', unit = '', height = '100%' }) {
  const reactId = useId()
  const gradId = `minichart-grad-${reactId.replace(/[:]/g, '')}`

  if (!data || data.length < 2) {
    return (
      <div
        className="flex h-full items-center justify-center font-mono text-[10px] uppercase tracking-wider text-white/30"
        style={typeof height === 'number' ? { height } : undefined}
      >
        // SIN TELEMETRÍA
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.2} />
            <stop offset="100%" stopColor={color} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={['dataMin', 'dataMax']} />
        <Tooltip
          content={<ChartTooltip unit={unit} labelFormatter={(ts) => new Date(ts).toLocaleTimeString('es-CL')} />}
          cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeDasharray: '2 2' }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#${gradId})`}
          isAnimationActive={false}
          dot={false}
          activeDot={{ r: 3, fill: '#FFFFFF', stroke: color, strokeWidth: 1.5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default memo(MiniChart)
