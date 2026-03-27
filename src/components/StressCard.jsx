import { useHealth } from '../context/HealthContext'

function StressGauge({ value = 58 }) {
  const size = 110
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  // Only draw bottom half arc (180 degrees)
  const startAngle = 180
  const endAngle = 360
  const totalDegrees = 180

  // Convert to SVG arc
  const polarToCartesian = (cx, cy, r, angleDeg) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    }
  }

  const describeArc = (cx, cy, r, startDeg, endDeg) => {
    const s = polarToCartesian(cx, cy, r, startDeg)
    const e = polarToCartesian(cx, cy, r, endDeg)
    const large = endDeg - startDeg > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`
  }

  // Full track arc: 180° to 360°
  const trackPath = describeArc(size / 2, size / 2, radius, 180, 359.9)

  // Value arc: from 180 to 180 + (value/100) * 180
  const valueDeg = 180 + (value / 100) * totalDegrees
  const valuePath = describeArc(size / 2, size / 2, radius, 180, Math.min(valueDeg, 359.9))

  // Stress color
  let color = '#10b981'
  if (value > 70) color = '#ef4444'
  else if (value > 40) color = '#f97316'

  const circumference = Math.PI * radius // half circle
  const dashLength = (value / 100) * circumference

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size / 2 + 20 }}>
      <svg width={size} height={size / 2 + 10} viewBox={`0 0 ${size} ${size / 2 + 10}`}>
        {/* Track */}
        <path
          d={trackPath}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Value */}
        <path
          d={valuePath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center">
        <span className="text-2xl font-bold text-gray-800">{value}</span>
        <span className="text-[10px] text-gray-400">Midden</span>
      </div>
    </div>
  )
}

function EnergyBar({ value = 8 }) {
  // Battery-style bar
  const segments = 10
  const filledSegments = Math.round((value / 100) * segments)

  let color = '#10b981'
  if (value < 20) color = '#ef4444'
  else if (value < 40) color = '#f97316'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="flex gap-0.5 items-end h-8">
          {Array.from({ length: segments }).map((_, i) => {
            const filled = i < filledSegments
            const height = 12 + (i / segments) * 16
            return (
              <div
                key={i}
                className="w-2.5 rounded-sm"
                style={{
                  height,
                  backgroundColor: filled ? color : '#e5e7eb',
                  transition: 'background-color 0.3s',
                }}
              />
            )
          })}
        </div>
        <span className="text-2xl font-bold" style={{ color }}>{value}%</span>
      </div>
      <p className="text-xs text-gray-400">
        {value < 20 ? 'Zeer laag — rust aanbevolen' : value < 40 ? 'Laag — neem het rustig' : 'Energie niveau'}
      </p>
    </div>
  )
}

export default function StressCard() {
  const { metrics } = useHealth()
  const { stress, energy } = metrics

  return (
    <div className="space-y-3">
      {/* Stress card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-700">Stress</h3>
          <span className="text-[10px] bg-orange-50 text-orange-500 font-semibold px-2 py-0.5 rounded-full">
            Vandaag
          </span>
        </div>
        <div className="flex items-start gap-4">
          <StressGauge value={stress.current} />
          <div className="flex-1 space-y-2 pt-1">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Hoogste</span>
              <span className="text-sm font-bold text-red-500">{stress.highest}</span>
            </div>
            <div className="w-full h-1 bg-gray-100 rounded-full">
              <div className="h-full bg-red-400 rounded-full" style={{ width: `${stress.highest}%` }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Gemiddeld</span>
              <span className="text-sm font-bold text-orange-500">{stress.average}</span>
            </div>
            <div className="w-full h-1 bg-gray-100 rounded-full">
              <div className="h-full bg-orange-400 rounded-full" style={{ width: `${stress.average}%` }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Laagste</span>
              <span className="text-sm font-bold text-green-500">{stress.lowest}</span>
            </div>
            <div className="w-full h-1 bg-gray-100 rounded-full">
              <div className="h-full bg-green-400 rounded-full" style={{ width: `${stress.lowest}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Energy card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-700">Energie</h3>
          <span className="text-[10px] bg-gray-100 text-gray-500 font-semibold px-2 py-0.5 rounded-full">
            Huidig
          </span>
        </div>
        <EnergyBar value={energy} />
      </div>
    </div>
  )
}
