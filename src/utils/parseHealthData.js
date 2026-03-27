/**
 * Parse Apple Health JSON export format
 * Supports the standard Apple Health export structure
 */

export function parseAppleHealthJSON(jsonData) {
  const result = {
    hrv: null,
    rhr: null,
    spo2: null,
    temperature: null,
    sleepHours: null,
    respiratoryRate: null,
    heartRate: null,
    steps: null,
    workouts: [],
    importedAt: new Date().toISOString(),
    rawMetrics: {},
  }

  try {
    const data = jsonData?.data || jsonData

    // Parse metrics array
    if (data?.metrics && Array.isArray(data.metrics)) {
      data.metrics.forEach((metric) => {
        const name = metric.name?.toLowerCase()
        const entries = metric.data || []

        // Get most recent value
        const sorted = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date))
        const latest = sorted[0]

        result.rawMetrics[name] = sorted.map((e) => ({
          date: e.date,
          value: e.qty ?? e.value ?? e.asleep ?? null,
        }))

        if (!latest) return

        const val = latest.qty ?? latest.value ?? null

        switch (name) {
          case 'hrv':
          case 'heart_rate_variability_sdnn':
          case 'heartratevariabilitysdnn':
            if (val !== null) result.hrv = parseFloat(val.toFixed(1))
            break
          case 'resting_heart_rate':
          case 'restingheartrate':
            if (val !== null) result.rhr = parseFloat(val.toFixed(1))
            break
          case 'oxygen_saturation':
          case 'oxygensaturation':
            if (val !== null) result.spo2 = parseFloat((val > 1 ? val : val * 100).toFixed(1))
            break
          case 'body_temperature':
          case 'bodytemperature':
          case 'basal_body_temperature':
            if (val !== null) result.temperature = parseFloat(val.toFixed(1))
            break
          case 'respiratory_rate':
          case 'respiratoryrate':
            if (val !== null) result.respiratoryRate = parseFloat(val.toFixed(1))
            break
          case 'heart_rate':
          case 'heartrate':
            if (val !== null) result.heartRate = parseFloat(val.toFixed(1))
            break
          case 'step_count':
          case 'stepcount':
          case 'steps':
            if (val !== null) result.steps = Math.round(val)
            break
          case 'sleep_analysis':
          case 'sleepanalysis': {
            // Sum up sleep durations
            const totalMinutes = entries.reduce((acc, e) => {
              const qty = e.qty ?? e.value ?? 0
              return acc + qty
            }, 0)
            if (totalMinutes > 0) {
              // If qty is in hours already, convert to hours; if minutes, divide by 60
              result.sleepHours = totalMinutes > 24 ? parseFloat((totalMinutes / 60).toFixed(2)) : parseFloat(totalMinutes.toFixed(2))
            }
            break
          }
          default:
            break
        }
      })
    }

    // Parse workouts
    if (data?.workouts && Array.isArray(data.workouts)) {
      result.workouts = data.workouts.slice(0, 20).map((w) => ({
        type: w.name || w.workoutActivityType || 'Onbekend',
        date: w.start || w.date || null,
        duration: w.duration || null,
        calories: w.activeEnergy?.qty || w.calories || null,
        distance: w.distance?.qty || w.distance || null,
      }))
    }

    return { success: true, data: result }
  } catch (err) {
    return { success: false, error: err.message, data: result }
  }
}

/**
 * Compute summary counts for display after import
 */
export function getImportSummary(parsedData) {
  const items = []
  if (parsedData.hrv !== null) items.push(`HRV: ${parsedData.hrv} ms`)
  if (parsedData.rhr !== null) items.push(`RHR: ${parsedData.rhr} bpm`)
  if (parsedData.spo2 !== null) items.push(`SpO2: ${parsedData.spo2}%`)
  if (parsedData.temperature !== null) items.push(`Temp: ${parsedData.temperature}°C`)
  if (parsedData.sleepHours !== null) items.push(`Slaap: ${formatSleepHours(parsedData.sleepHours)}`)
  if (parsedData.respiratoryRate !== null) items.push(`RR: ${parsedData.respiratoryRate} rpm`)
  if (parsedData.steps !== null) items.push(`Stappen: ${parsedData.steps.toLocaleString('nl-NL')}`)
  if (parsedData.workouts.length > 0) items.push(`${parsedData.workouts.length} workouts`)
  return items
}

export function formatSleepHours(hours) {
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return `${h}u ${m}m`
}
