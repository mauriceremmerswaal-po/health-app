import { useHealth } from '../context/HealthContext'
import ExerciseAdvice from '../components/ExerciseAdvice'
import CircularProgress from '../components/CircularProgress'
import { Dumbbell, TrendingUp, Calendar } from 'lucide-react'

function PageHeader() {
  return (
    <div className="px-4 pt-10 pb-4 bg-white shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <Dumbbell size={20} className="text-blue-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Fitness</h1>
          <p className="text-xs text-gray-400">Trainingsadvies voor vandaag</p>
        </div>
      </div>
    </div>
  )
}

function ReadinessBar({ recovery, sleep, load }) {
  const readiness = Math.round((recovery * 0.5) + (sleep * 0.3) + ((100 - load) * 0.2))
  const clamped = Math.min(100, Math.max(0, readiness))

  let label = 'Laag'
  let color = '#ef4444'
  if (clamped >= 70) { label = 'Uitstekend'; color = '#10b981' }
  else if (clamped >= 55) { label = 'Goed'; color = '#3b82f6' }
  else if (clamped >= 40) { label = 'Matig'; color = '#f97316' }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-blue-500" />
          <h3 className="text-sm font-bold text-gray-700">Trainingsgereedheid</h3>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: color }}>
          {label}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <CircularProgress
          value={clamped}
          size={80}
          strokeWidth={8}
          color={color}
          label=""
          sublabel=""
        />
        <div className="flex-1 space-y-2">
          <div>
            <div className="flex justify-between mb-0.5">
              <span className="text-[11px] text-gray-400">Herstel</span>
              <span className="text-[11px] font-bold text-gray-600">{recovery}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-green-400 rounded-full" style={{ width: `${recovery}%`, transition: 'width 0.5s' }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-0.5">
              <span className="text-[11px] text-gray-400">Slaap score</span>
              <span className="text-[11px] font-bold text-gray-600">{sleep}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-purple-400 rounded-full" style={{ width: `${sleep}%`, transition: 'width 0.5s' }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-0.5">
              <span className="text-[11px] text-gray-400">Belasting</span>
              <span className="text-[11px] font-bold text-gray-600">{load}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-orange-400 rounded-full" style={{ width: `${load}%`, transition: 'width 0.5s' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Fitness() {
  const { metrics } = useHealth()

  return (
    <div>
      <PageHeader />
      <div className="px-4 py-5 space-y-4">
        <ReadinessBar
          recovery={metrics.recovery}
          sleep={metrics.sleepScore}
          load={metrics.load}
        />
        <div>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
            Advies voor vandaag
          </h2>
          <ExerciseAdvice detailed={true} />
        </div>
      </div>
    </div>
  )
}
