import { CheckCircle, Clock, Zap, ChevronRight } from 'lucide-react'
import { useHealth } from '../context/HealthContext'
import { getExerciseAdvice, getWeeklyPlan } from '../utils/exerciseLogic'

export default function ExerciseAdvice({ detailed = false }) {
  const { metrics } = useHealth()

  const advice = getExerciseAdvice({
    recovery: metrics.recovery,
    sleep: metrics.sleepScore,
    hrv: metrics.hrv,
    stress: metrics.stress?.average,
    load: metrics.load,
  })

  const weekPlan = getWeeklyPlan(advice)

  return (
    <div className="space-y-4">
      {/* Main advice card */}
      <div
        className="rounded-2xl p-5 shadow-sm border"
        style={{
          backgroundColor: advice.bgColor,
          borderColor: advice.borderColor,
        }}
      >
        <div className="flex items-start gap-3 mb-4">
          <span className="text-3xl">{advice.emoji}</span>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold" style={{ color: advice.color }}>
                {advice.title}
              </h2>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: advice.color }}
              >
                Score {Math.round(advice.score)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">{advice.explanation}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-white/70 rounded-xl p-2.5 flex items-center gap-2">
            <Clock size={14} style={{ color: advice.color }} />
            <div>
              <p className="text-[10px] text-gray-400">Duur</p>
              <p className="text-xs font-bold text-gray-700">{advice.duration}</p>
            </div>
          </div>
          <div className="bg-white/70 rounded-xl p-2.5 flex items-center gap-2">
            <Zap size={14} style={{ color: advice.color }} />
            <div>
              <p className="text-[10px] text-gray-400">Intensiteit</p>
              <p className="text-xs font-bold text-gray-700">{advice.intensity}</p>
            </div>
          </div>
        </div>

        {/* Activities */}
        <div>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">Aanbevolen activiteiten</p>
          <div className="space-y-1.5">
            {advice.activities.map((activity) => (
              <div key={activity} className="flex items-center gap-2">
                <CheckCircle size={13} style={{ color: advice.color }} className="shrink-0" />
                <span className="text-xs text-gray-600">{activity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tips card */}
      {detailed && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Tips voor vandaag</h3>
          <div className="space-y-2">
            {advice.tips.map((tip) => (
              <div key={tip} className="flex items-start gap-2.5">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: advice.bgColor }}
                >
                  <span className="text-[10px]">✓</span>
                </div>
                <span className="text-xs text-gray-600 leading-relaxed">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metrics basis */}
      {detailed && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Gebaseerd op</h3>
          <div className="space-y-2">
            {[
              { label: 'Herstel', value: `${metrics.recovery}%`, color: metrics.recovery > 70 ? '#10b981' : metrics.recovery > 50 ? '#f97316' : '#ef4444' },
              { label: 'Slaap score', value: `${metrics.sleepScore}%`, color: metrics.sleepScore > 80 ? '#10b981' : metrics.sleepScore > 60 ? '#f97316' : '#ef4444' },
              { label: 'HRV', value: `${metrics.hrv} ms`, color: metrics.hrv > 45 ? '#10b981' : metrics.hrv > 30 ? '#f97316' : '#ef4444' },
              { label: 'Stress gemiddeld', value: metrics.stress?.average, color: metrics.stress?.average < 40 ? '#10b981' : metrics.stress?.average < 60 ? '#f97316' : '#ef4444' },
              { label: 'Belasting', value: `${metrics.load}%`, color: metrics.load < 70 ? '#10b981' : metrics.load < 85 ? '#f97316' : '#ef4444' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{label}</span>
                <span className="text-xs font-bold" style={{ color }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly plan */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-bold text-gray-700 mb-3">Week planning</h3>
        <div className="flex gap-1.5">
          {weekPlan.map((day) => (
            <div
              key={day.day}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div
                className="w-full h-1.5 rounded-full"
                style={{
                  backgroundColor: day.active ? day.color : '#e5e7eb',
                  opacity: day.active ? 1 : 0.6,
                }}
              />
              <span className={`text-[10px] font-${day.active ? 'bold' : 'medium'} ${day.active ? 'text-gray-800' : 'text-gray-400'}`}>
                {day.day}
              </span>
              <span
                className="text-[9px] font-semibold px-1 py-0.5 rounded"
                style={{
                  backgroundColor: day.active ? day.color + '20' : '#f3f4f6',
                  color: day.active ? day.color : '#9ca3af',
                }}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
