import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { parseAppleHealthJSON } from '../utils/parseHealthData'

const STORAGE_KEY = 'health_dashboard_data'

const DEFAULT_METRICS = {
  hrv: 48.6,
  rhr: 50.3,
  spo2: 95.9,
  temperature: 35.6,
  sleepHours: 6.85, // 6h 51m
  respiratoryRate: 13.9,
  heartRate: 72,
  steps: 8423,
  load: 67,
  recovery: 61,
  sleepScore: 92,
  cardioLoad: 13,
  stress: {
    highest: 100,
    lowest: 2,
    average: 55,
    current: 58,
  },
  energy: 8,
  activity: 'Actief',
  weather: {
    temp: 14,
    condition: 'Bewolkt',
    icon: 'cloud',
  },
  cardioHistory: [
    { day: 'Ma', value: 18 },
    { day: 'Di', value: 22 },
    { day: 'Wo', value: 15 },
    { day: 'Do', value: 19 },
    { day: 'Vr', value: 16 },
    { day: 'Za', value: 12 },
    { day: 'Zo', value: 13 },
  ],
  timeline: [
    {
      id: 1,
      type: 'sleep',
      title: 'Nachtrust',
      time: '22:34 — 05:25',
      detail: '6u 51m • Slaapscore 92',
      icon: 'moon',
    },
    {
      id: 2,
      type: 'activity',
      title: 'Ochtendwandeling',
      time: '07:15 — 07:52',
      detail: '37 min • 3,2 km • 142 kcal',
      icon: 'footsteps',
    },
    {
      id: 3,
      type: 'hrv',
      title: 'HRV meting',
      time: '05:25',
      detail: '48.6 ms • Normaal',
      icon: 'heart',
    },
  ],
  importedAt: null,
  workouts: [],
}

const HealthContext = createContext(null)

export function HealthProvider({ children }) {
  const [metrics, setMetrics] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        return { ...DEFAULT_METRICS, ...parsed }
      }
    } catch {
      // ignore
    }
    return DEFAULT_METRICS
  })

  const [importStatus, setImportStatus] = useState(null) // null | 'loading' | 'success' | 'error'
  const [importSummary, setImportSummary] = useState([])

  // Persist to localStorage whenever metrics change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(metrics))
    } catch {
      // ignore storage errors
    }
  }, [metrics])

  const importHealthData = useCallback((jsonData) => {
    setImportStatus('loading')
    try {
      const { success, data, error } = parseAppleHealthJSON(jsonData)

      if (!success) {
        setImportStatus('error')
        return
      }

      // Merge imported data with current metrics
      setMetrics((prev) => {
        const updated = { ...prev }

        if (data.hrv !== null) updated.hrv = data.hrv
        if (data.rhr !== null) updated.rhr = data.rhr
        if (data.spo2 !== null) updated.spo2 = data.spo2
        if (data.temperature !== null) updated.temperature = data.temperature
        if (data.sleepHours !== null) updated.sleepHours = data.sleepHours
        if (data.respiratoryRate !== null) updated.respiratoryRate = data.respiratoryRate
        if (data.heartRate !== null) updated.heartRate = data.heartRate
        if (data.steps !== null) updated.steps = data.steps
        if (data.workouts.length > 0) updated.workouts = data.workouts
        updated.importedAt = data.importedAt

        // Recompute scores based on imported data
        updated.recovery = computeRecovery(updated)
        updated.sleepScore = computeSleepScore(updated)

        return updated
      })

      // Build summary for display
      const summary = []
      if (data.hrv !== null) summary.push(`HRV: ${data.hrv} ms`)
      if (data.rhr !== null) summary.push(`RHR: ${data.rhr} bpm`)
      if (data.spo2 !== null) summary.push(`SpO2: ${data.spo2}%`)
      if (data.temperature !== null) summary.push(`Temp: ${data.temperature}°C`)
      if (data.sleepHours !== null) {
        const h = Math.floor(data.sleepHours)
        const m = Math.round((data.sleepHours - h) * 60)
        summary.push(`Slaap: ${h}u ${m}m`)
      }
      if (data.respiratoryRate !== null) summary.push(`RR: ${data.respiratoryRate} rpm`)
      if (data.steps !== null) summary.push(`Stappen: ${data.steps.toLocaleString('nl-NL')}`)
      if (data.workouts.length > 0) summary.push(`${data.workouts.length} workouts`)

      setImportSummary(summary)
      setImportStatus('success')

      // Reset status after 5 seconds
      setTimeout(() => setImportStatus(null), 5000)
    } catch {
      setImportStatus('error')
      setTimeout(() => setImportStatus(null), 3000)
    }
  }, [])

  const resetToDefaults = useCallback(() => {
    setMetrics(DEFAULT_METRICS)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return (
    <HealthContext.Provider
      value={{
        metrics,
        setMetrics,
        importHealthData,
        importStatus,
        importSummary,
        resetToDefaults,
      }}
    >
      {children}
    </HealthContext.Provider>
  )
}

export function useHealth() {
  const ctx = useContext(HealthContext)
  if (!ctx) throw new Error('useHealth must be used within HealthProvider')
  return ctx
}

// Helper computations
function computeRecovery(metrics) {
  let score = 60
  if (metrics.hrv >= 50) score += 10
  else if (metrics.hrv < 30) score -= 15
  if (metrics.sleepHours >= 7.5) score += 10
  else if (metrics.sleepHours < 6) score -= 15
  if (metrics.rhr <= 55) score += 5
  else if (metrics.rhr > 70) score -= 10
  return Math.min(100, Math.max(0, Math.round(score)))
}

function computeSleepScore(metrics) {
  let score = 70
  if (metrics.sleepHours >= 8) score += 20
  else if (metrics.sleepHours >= 7) score += 15
  else if (metrics.sleepHours >= 6) score += 5
  else score -= 15
  if (metrics.spo2 >= 96) score += 5
  else if (metrics.spo2 < 94) score -= 10
  return Math.min(100, Math.max(0, Math.round(score)))
}
