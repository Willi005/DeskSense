import { memo, useId } from 'react'
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import ChartTooltip from './ChartTooltip'

const fmtTime = (ts) => {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
}

// Compact sparkline-style area/line chart for dashboard cards.
// Transparent background with professional scale axes and delimitation grid lines.
function MiniChart({ data, color = '#FFFFFF', unit = '', height = '100%', isLarge = false }) {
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

  const chartMargin = isLarge
    ? { top: 12, right: 16, bottom: 22, left: 8 }
    : { top: 6, right: 8, bottom: 16, left: 4 }

  const tickStyle = {
    fill: 'rgba(255,255,255,0.45)',
    fontSize: isLarge ? 10 : 8,
    fontFamily: 'monospace',
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={chartMargin}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.2} />
            <stop offset="100%" stopColor={color} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} strokeDasharray="2 3" />
        <XAxis
          dataKey="ts"
          tickFormatter={fmtTime}
          tick={tickStyle}
          axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
          tickLine={false}
          tickMargin={isLarge ? 6 : 4}
          height={isLarge ? 22 : 16}
          minTickGap={32}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={['auto', 'auto']}
          tick={tickStyle}
          axisLine={false}
          tickLine={false}
          width={isLarge ? 34 : 24}
          tickCount={isLarge ? 4 : 3}
          tickMargin={4}
          tickFormatter={(val) => Math.round(val)}
        />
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
