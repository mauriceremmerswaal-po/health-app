// Parse HealthAutoExport JSON format
export function parseHealthData(rawData) {
  const data = rawData.data || rawData;
  const metrics = data.metrics || [];
  const workoutsRaw = data.workouts || [];

  const metricsByName = {};
  for (const m of metrics) {
    metricsByName[m.name] = m.data || [];
  }

  function getMetricSorted(name) {
    const arr = metricsByName[name] || [];
    return [...arr].sort((a, b) => a.date.localeCompare(b.date));
  }

  function mapMetric(name, limit = null) {
    const arr = getMetricSorted(name);
    const sliced = limit ? arr.slice(-limit) : arr;
    return sliced.map((e) => ({
      date: e.date.slice(0, 10),
      value: Math.round(e.qty * 10) / 10,
    }));
  }

  // Sleep - uses totalSleep field
  const sleepRaw = getMetricSorted('sleep_analysis');
  const sleep = sleepRaw.map((e) => ({
    date: e.date.slice(0, 10),
    value: Math.round((e.totalSleep || 0) * 10) / 10,
    deep: Math.round((e.deep || 0) * 10) / 10,
    rem: Math.round((e.rem || 0) * 10) / 10,
    core: Math.round((e.core || 0) * 10) / 10,
    awake: Math.round((e.awake || 0) * 10) / 10,
  }));

  // Workouts
  const workouts = workoutsRaw
    .map((w) => {
      const dist = w.distance;
      const avghr = w.avgHeartRate;
      const maxhr = w.maxHeartRate;
      const kcal = w.activeEnergyBurned;
      const dur = w.duration || 0;
      return {
        name: w.name,
        date: (w.start || '').slice(0, 10),
        startTime: w.start || '',
        duration: Math.round((dur / 60) * 10) / 10,
        distance: dist && typeof dist === 'object' ? Math.round(dist.qty * 100) / 100 : null,
        distUnit: dist && typeof dist === 'object' ? dist.units : null,
        avgHR: avghr && typeof avghr === 'object' ? Math.round(avghr.qty) : null,
        maxHR: maxhr && typeof maxhr === 'object' ? Math.round(maxhr.qty) : null,
        kcal: kcal && typeof kcal === 'object' ? Math.round(kcal.qty / 4.184) : null,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return {
    hrv: mapMetric('heart_rate_variability', 90),
    rhr: mapMetric('resting_heart_rate', 90),
    spo2: mapMetric('blood_oxygen_saturation', 90),
    sleep,
    vo2: mapMetric('vo2_max'),
    weight: mapMetric('weight_body_mass'),
    workouts,
  };
}

export function formatSleepHours(hours) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}u ${m}m`;
}
