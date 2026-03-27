import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts'
import { useHealth } from '../context/HealthContext'
import { TrendingDown } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-800 text-white text-xs rounded-lg px-2.5 py-1.5 shadow-lg">
        <p className="font-semibold">{label}</p>
        <p>{payload[0].value} belasting</p>
      </div>
    )
  }
  return null
}

export default function CardioChart() {
  const { metrics } = useHealth()
  const { cardioHistory, cardioLoad } = metrics

  // Determine status
  let status = 'Onttraining'
  let statusColor = '#f97316'
  let statusBg = '#fff7ed'

  if (cardioLoad > 25) {
    status = 'Productief'
    statusColor = '#10b981'
    statusBg = '#f0fdf4'
  } else if (cardioLoad > 15) {
    status = 'Onderhoud'
    statusColor = '#3b82f6'
    statusBg = '#eff6ff'
  } else if (cardioLoad > 35) {
    status = 'Overbelasting'
    statusColor = '#ef4444'
    statusBg = '#fef2f2'
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-gray-700">Cardiobelasting</h3>
        <div
          className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: statusBg, color: statusColor }}
        >
          <TrendingDown size={10} />
          <span>{status}</span>
        </div>
      </div>

      {/* Current value */}
      <div className="flex items-baseline gap-1 mb-3">
        <span className="text-3xl font-bold text-gray-800">{cardioLoad}</span>
        <span className="text-sm text-gray-400">van de 7 dagen</span>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={100}>
        <AreaChart data={cardioHistory} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
          <defs>
            <linearGradient id="cardioGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="day"
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide domain={[0, 40]} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={25} stroke="#10b981" strokeDasharray="3 3" strokeWidth={1} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#f97316"
            strokeWidth={2.5}
            fill="url(#cardioGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#f97316', stroke: 'white', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>

      <div className="flex items-center gap-1.5 mt-2">
        <div className="w-6 h-px border-t border-dashed border-green-400" />
        <span className="text-[10px] text-gray-400">Optimale zone (25+)</span>
      </div>
    </div>
  )
}
