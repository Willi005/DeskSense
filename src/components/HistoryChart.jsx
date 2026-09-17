import { memo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import TactileCard from './TactileCard'
import ChartTooltip from './ChartTooltip'
import { SENSORS } from '../lib/sensors'

const SENSOR_INDEXES = {
  pm25: '02',
  temperatura: '03',
  humedad: '04',
  luz: '05',
  ruido: '06',
}

const CHART_COLORS = {
  axis: 'rgba(255,255,255,0.4)',
  grid: 'rgba(255,255,255,0.04)',
  axisLine: 'rgba(255,255,255,0.06)',
  cursor: 'rgba(255,255,255,0.2)',
}

function ChartSkeleton() {
  return (
    <div className="relative h-full overflow-hidden rounded-sm">
      <div className="flex h-full items-end gap-1.5 px-2 pb-2">
        {[40, 65, 50, 80, 60, 90, 55, 75, 45, 70, 85, 50].map((h, i) => (
          <div key={i} className="flex-1 rounded-sm bg-white/[0.04]" style={{ height: `${h}%` }} />
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-0 animate-shimmer"
        style={{
          background: 'linear-gradient(100deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%)',
        }}
      />
    </div>
  )
}

function HistoryChart({ sensorKey, data = [], color = '#FFFFFF', spanDays = 1, loading = false }) {
  const sensor = SENSORS[sensorKey] || { label: sensorKey, unit: '' }
  const index = SENSOR_INDEXES[sensorKey] || '—'
  const axisTick = { fill: CHART_COLORS.axis, fontSize: 10, fontFamily: 'monospace' }
  const fmtTime = (ts) =>
    spanDays > 2
      ? new Date(ts).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' })
      : new Date(ts).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })

  return (
    <TactileCard
      index={index}
      title={sensor.label}
      statusDot={color}
      statusText={sensor.unit ? `[${sensor.unit}]` : undefined}
      className="flex flex-col"
    >
      <div className="tactile-well h-[210px] p-2.5">
        {loading ? (
          <ChartSkeleton />
        ) : data.length < 2 ? (
          <div className="flex h-full items-center justify-center font-mono text-xs text-white/30">
            // SIN DATOS EN ESTE RANGO
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -14 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="2 4" />
              <XAxis
                dataKey="ts"
                tickFormatter={fmtTime}
                tick={axisTick}
                axisLine={{ stroke: CHART_COLORS.axisLine }}
                tickLine={false}
                tickMargin={8}
                height={28}
                minTickGap={40}
                interval="preserveStartEnd"
              />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} width={42} />
              <Tooltip
                content={<ChartTooltip unit={sensor.unit} labelFormatter={(ts) => new Date(ts).toLocaleString('es-CL')} />}
                cursor={{ stroke: CHART_COLORS.cursor }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={1.5}
                dot={{ r: 1, fill: color, strokeWidth: 0 }}
                activeDot={{ r: 3, fill: '#FFFFFF', stroke: color, strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </TactileCard>
  )
}

export default memo(HistoryChart)
