import { Moon, Footprints, Heart, Dumbbell, Bike, Coffee } from 'lucide-react'
import { useHealth } from '../context/HealthContext'

const ICON_MAP = {
  moon: Moon,
  footsteps: Footprints,
  heart: Heart,
  dumbbell: Dumbbell,
  bike: Bike,
  coffee: Coffee,
}

const TYPE_COLORS = {
  sleep: { bg: '#ede9fe', text: '#7c3aed', border: '#ddd6fe' },
  activity: { bg: '#dcfce7', text: '#16a34a', border: '#bbf7d0' },
  hrv: { bg: '#dbeafe', text: '#2563eb', border: '#bfdbfe' },
  workout: { bg: '#ffedd5', text: '#ea580c', border: '#fed7aa' },
  default: { bg: '#f3f4f6', text: '#6b7280', border: '#e5e7eb' },
}

export default function Timeline() {
  const { metrics } = useHealth()
  const events = metrics.timeline || []

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 mb-3">Tijdlijn</h3>
      <div className="space-y-0">
        {events.map((event, index) => {
          const IconComponent = ICON_MAP[event.icon] || Heart
          const colors = TYPE_COLORS[event.type] || TYPE_COLORS.default
          const isLast = index === events.length - 1

          return (
            <div key={event.id} className="flex gap-3">
              {/* Timeline line + icon */}
              <div className="flex flex-col items-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: colors.bg, border: `1.5px solid ${colors.border}` }}
                >
                  <IconComponent size={14} style={{ color: colors.text }} />
                </div>
                {!isLast && <div className="w-px flex-1 my-1" style={{ backgroundColor: colors.border }} />}
              </div>

              {/* Content */}
              <div className={`flex-1 pb-3 ${isLast ? '' : ''}`}>
                <div className="flex items-start justify-between">
                  <p className="text-sm font-semibold text-gray-700">{event.title}</p>
                  <span className="text-[10px] text-gray-400 shrink-0 ml-2">{event.time}</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{event.detail}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
