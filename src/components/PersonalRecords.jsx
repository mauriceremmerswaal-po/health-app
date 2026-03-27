import { useHealth } from '../context/HealthContext';

function formatPace(minPerKm) {
  if (!minPerKm || minPerKm === Infinity) return '—';
  const m = Math.floor(minPerKm);
  const s = Math.round((minPerKm - m) * 60);
  return `${m}:${s.toString().padStart(2, '0')} /km`;
}

function formatDuration(min) {
  if (!min) return '—';
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h > 0) return `${h}u ${m}m`;
  return `${m} min`;
}

export default function PersonalRecords() {
  const { data } = useHealth();
  const { workouts, hrv, rhr } = data;

  // Longest outdoor run
  const runs = workouts.filter(
    (w) => w.name === 'Buiten Rennen' && w.distance
  );
  const longestRun = runs.reduce(
    (max, w) => (w.distance > (max?.distance || 0) ? w : max),
    null
  );

  // Best (fastest) pace across all runs
  const bestPace = runs.reduce((best, w) => {
    if (!w.distance || !w.duration) return best;
    const p = w.duration / w.distance;
    return p < best ? p : best;
  }, Infinity);

  // Lowest resting heart rate
  const lowestRHR = rhr.length
    ? Math.min(...rhr.map((e) => e.value))
    : null;

  // Highest HRV
  const highestHRV = hrv.length
    ? Math.max(...hrv.map((e) => e.value))
    : null;

  // Most kcal in a single workout
  const highestKcal = workouts.reduce(
    (max, w) => (w.kcal && w.kcal > max ? w.kcal : max),
    0
  );

  // Longest strength session
  const strengthSessions = workouts.filter(
    (w) => w.name === 'Traditionele Krachttraining'
  );
  const longestStrength = strengthSessions.reduce(
    (max, w) => (w.duration > (max?.duration || 0) ? w : max),
    null
  );

  const records = [
    {
      icon: '🏃',
      label: 'Langste run',
      value: longestRun ? `${longestRun.distance} km` : '—',
      color: '#f97316',
    },
    {
      icon: '⚡',
      label: 'Snelste pace',
      value: bestPace !== Infinity ? formatPace(bestPace) : '—',
      color: '#eab308',
    },
    {
      icon: '💓',
      label: 'Laagste RHR ooit',
      value: lowestRHR ? `${lowestRHR} bpm` : '—',
      color: '#6366f1',
    },
    {
      icon: '🧠',
      label: 'Hoogste HRV ooit',
      value: highestHRV ? `${Math.round(highestHRV)} ms` : '—',
      color: '#10b981',
    },
    {
      icon: '🔥',
      label: 'Meeste kcal',
      value: highestKcal ? `${Math.round(highestKcal)} kcal` : '—',
      color: '#ef4444',
    },
    {
      icon: '💪',
      label: 'Langste krachttraining',
      value: longestStrength
        ? formatDuration(longestStrength.duration)
        : '—',
      color: '#a855f7',
    },
  ];

  return (
    <div
      className="rounded-xl border p-6 md:p-7"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {records.map((rec) => (
          <div
            key={rec.label}
            className="rounded-lg border p-3"
            style={{ background: '#0e1018', borderColor: '#1e2130' }}
          >
            <div
              className="text-xl mb-2"
              style={{ lineHeight: 1 }}
            >
              {rec.icon}
            </div>
            <p className="text-xs mb-1" style={{ color: '#64748b' }}>
              {rec.label}
            </p>
            <p
              className="text-sm font-bold"
              style={{ color: rec.color }}
            >
              {rec.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
