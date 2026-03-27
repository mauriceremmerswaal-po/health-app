import { Activity, Heart, Wind, Droplets, Thermometer, Moon, Zap } from 'lucide-react'

const ICON_MAP = {
  activity: Activity,
  heart: Heart,
  wind: Wind,
  droplets: Droplets,
  thermometer: Thermometer,
  moon: Moon,
  zap: Zap,
}

export default function MetricCard({
  icon = 'heart',
  label = '',
  value = '',
  unit = '',
  status = 'Normaal',
  statusColor = 'green',
  barValue = 60, // 0-100 for the vertical bar
  barColor = '#10b981',
}) {
  const IconComponent = ICON_MAP[icon] || Heart

  const statusColorMap = {
    green: { bg: '#dcfce7', text: '#16a34a' },
    orange: { bg: '#ffedd5', text: '#ea580c' },
    red: { bg: '#fee2e2', text: '#dc2626' },
    blue: { bg: '#dbeafe', text: '#2563eb' },
    gray: { bg: '#f3f4f6', text: '#6b7280' },
  }

  const colors = statusColorMap[statusColor] || statusColorMap.green

  return (
    <div className="metric-card bg-white rounded-2xl p-3.5 shadow-sm flex items-center gap-3">
      {/* Icon */}
      <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <IconComponent size={16} style={{ color: colors.text }} strokeWidth={2} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide leading-none mb-0.5">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-bold text-gray-800 leading-tight">{value}</span>
          <span className="text-xs text-gray-400">{unit}</span>
        </div>
        <span
          className="inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-full mt-1"
          style={{ backgroundColor: colors.bg, color: colors.text }}
        >
          {status}
        </span>
      </div>

      {/* Vertical bar indicator */}
      <div className="shrink-0 w-2 h-14 bg-gray-100 rounded-full overflow-hidden flex flex-col justify-end">
        <div
          className="w-full rounded-full"
          style={{
            height: `${Math.min(100, Math.max(0, barValue))}%`,
            backgroundColor: barColor,
            transition: 'height 0.5s ease',
          }}
        />
      </div>
    </div>
  )
}
