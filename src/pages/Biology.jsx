import { useHealth } from '../context/HealthContext'
import ImportButton from '../components/ImportButton'
import { FlaskConical, RefreshCcw, Clock, Dumbbell } from 'lucide-react'
import { formatSleepHours } from '../utils/parseHealthData'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

function PageHeader() {
  return (
    <div className="px-4 pt-10 pb-4 bg-white shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
          <FlaskConical size={20} className="text-purple-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Biologie</h1>
          <p className="text-xs text-gray-400">Gezondheidsgegevens & import</p>
        </div>
      </div>
    </div>
  )
}

function MetricRow({ label, value, unit, color = '#10b981', status, statusBg, statusText }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-600">{label}</span>
      <div className="flex items-center gap-2">
        {status && (
          <span
            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: statusBg, color: statusText }}
          >
            {status}
          </span>
        )}
        <span className="text-sm font-bold" style={{ color }}>
          {value} <span className="text-xs font-normal text-gray-400">{unit}</span>
        </span>
      </div>
    </div>
  )
}

function SparklineChart({ data, color }) {
  if (!data || data.length < 2) return null
  const chartData = data.slice(-7).map((d, i) => ({ i, value: d.value }))
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function WorkoutsList({ workouts }) {
  if (!workouts || workouts.length === 0) {
    return (
      <p className="text-xs text-gray-400 text-center py-4">
        Geen workouts geïmporteerd
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {workouts.slice(0, 5).map((workout, i) => (
        <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
            <Dumbbell size={14} className="text-orange-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-700 truncate">{workout.type}</p>
            <p className="text-[11px] text-gray-400">
              {workout.date ? new Date(workout.date).toLocaleDateString('nl-NL') : '—'}
              {workout.duration ? ` • ${Math.round(workout.duration)} min` : ''}
              {workout.calories ? ` • ${Math.round(workout.calories)} kcal` : ''}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Biology() {
  const { metrics, resetToDefaults, importStatus } = useHealth()
  const {
    hrv, rhr, spo2, temperature, sleepHours, respiratoryRate,
    steps, heartRate, importedAt, workouts = [], rawMetrics = {},
  } = metrics

  const formattedSleep = formatSleepHours(sleepHours)

  return (
    <div>
      <PageHeader />
      <div className="px-4 py-5 space-y-4">

        {/* Import section */}
        <div>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
            Apple Health Import
          </h2>
          <ImportButton />
        </div>

        {/* Last import info */}
        {importedAt && (
          <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">
            <Clock size={13} className="text-blue-400 shrink-0" />
            <p className="text-xs text-blue-600">
              Laatste import: {new Date(importedAt).toLocaleString('nl-NL')}
            </p>
          </div>
        )}

        {/* Current metrics */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Huidige waarden</h3>
          <MetricRow
            label="HRV"
            value={hrv}
            unit="ms"
            color={hrv >= 40 ? '#10b981' : '#f97316'}
            status={hrv >= 40 ? 'Normaal' : 'Lager'}
            statusBg={hrv >= 40 ? '#dcfce7' : '#ffedd5'}
            statusText={hrv >= 40 ? '#16a34a' : '#ea580c'}
          />
          <MetricRow
            label="Rusthartslag"
            value={rhr}
            unit="bpm"
            color={rhr <= 60 ? '#10b981' : '#f97316'}
            status={rhr <= 60 ? 'Normaal' : 'Hoog'}
            statusBg={rhr <= 60 ? '#dcfce7' : '#ffedd5'}
            statusText={rhr <= 60 ? '#16a34a' : '#ea580c'}
          />
          <MetricRow
            label="SpO2"
            value={spo2}
            unit="%"
            color={spo2 >= 96 ? '#10b981' : '#f97316'}
            status={spo2 >= 96 ? 'Normaal' : 'Lager'}
            statusBg={spo2 >= 96 ? '#dcfce7' : '#ffedd5'}
            statusText={spo2 >= 96 ? '#16a34a' : '#ea580c'}
          />
          <MetricRow
            label="Lichaamstemperatuur"
            value={temperature}
            unit="°C"
            color={temperature >= 36.1 && temperature <= 37.2 ? '#10b981' : '#f97316'}
            status={temperature >= 36.1 && temperature <= 37.2 ? 'Normaal' : 'Afwijkend'}
            statusBg={temperature >= 36.1 && temperature <= 37.2 ? '#dcfce7' : '#ffedd5'}
            statusText={temperature >= 36.1 && temperature <= 37.2 ? '#16a34a' : '#ea580c'}
          />
          <MetricRow
            label="Ademfrequentie"
            value={respiratoryRate}
            unit="rpm"
            color="#10b981"
            status="Normaal"
            statusBg="#dcfce7"
            statusText="#16a34a"
          />
          <MetricRow
            label="Slaap"
            value={formattedSleep}
            unit=""
            color={sleepHours >= 7 ? '#10b981' : '#f97316'}
            status={sleepHours >= 7 ? 'Normaal' : 'Lager'}
            statusBg={sleepHours >= 7 ? '#dcfce7' : '#ffedd5'}
            statusText={sleepHours >= 7 ? '#16a34a' : '#ea580c'}
          />
          {steps && (
            <MetricRow
              label="Stappen"
              value={steps.toLocaleString('nl-NL')}
              unit="stappen"
              color="#3b82f6"
            />
          )}
          {heartRate && (
            <MetricRow
              label="Hartslag"
              value={heartRate}
              unit="bpm"
              color="#ef4444"
            />
          )}
        </div>

        {/* HRV trend sparkline */}
        {rawMetrics.hrv && rawMetrics.hrv.length > 1 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="text-sm font-bold text-gray-700 mb-1">HRV trend (7 dagen)</h3>
            <SparklineChart data={rawMetrics.hrv} color="#10b981" />
          </div>
        )}

        {/* Workouts */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-700">Recente workouts</h3>
            {workouts.length > 0 && (
              <span className="text-xs text-blue-500 font-semibold">{workouts.length} totaal</span>
            )}
          </div>
          <WorkoutsList workouts={workouts} />
        </div>

        {/* Reset button */}
        <button
          onClick={resetToDefaults}
          className="w-full flex items-center justify-center gap-2 py-3 border border-red-200 text-red-400 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors"
        >
          <RefreshCcw size={14} />
          Terugzetten naar standaardwaarden
        </button>
      </div>
    </div>
  )
}
