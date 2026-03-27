import { useHealth } from '../context/HealthContext';

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

export default function WeeklySummary() {
  const { data } = useHealth();
  const { workouts, hrv } = data;

  const today = new Date();
  const thisMonday = getMonday(today);
  const lastMonday = new Date(thisMonday);
  lastMonday.setDate(lastMonday.getDate() - 7);
  const lastSunday = new Date(thisMonday);
  lastSunday.setDate(lastSunday.getDate() - 1);

  const thisMondayKey = toDateKey(thisMonday);
  const todayKey = toDateKey(today);
  const lastMondayKey = toDateKey(lastMonday);
  const lastSundayKey = toDateKey(lastSunday);

  // This week's workouts
  const thisWeekWorkouts = workouts.filter(
    (w) => w.date >= thisMondayKey && w.date <= todayKey
  );
  const lastWeekWorkouts = workouts.filter(
    (w) => w.date >= lastMondayKey && w.date <= lastSundayKey
  );

  const thisWeekCount = thisWeekWorkouts.length;
  const lastWeekCount = lastWeekWorkouts.length;
  const workoutDiff = thisWeekCount - lastWeekCount;

  // Running km this week
  const thisWeekKm = thisWeekWorkouts
    .filter((w) => w.name?.includes('Rennen') && w.distance)
    .reduce((sum, w) => sum + w.distance, 0);

  // Total minutes this week
  const thisWeekMin = thisWeekWorkouts
    .filter((w) => w.duration)
    .reduce((sum, w) => sum + w.duration, 0);

  function formatMinutes(min) {
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    if (h > 0) return `${h}u ${m}m`;
    return `${m} min`;
  }

  // Avg HRV this week vs last week
  const thisWeekHRV = hrv.filter((e) => e.date >= thisMondayKey && e.date <= todayKey);
  const lastWeekHRV = hrv.filter((e) => e.date >= lastMondayKey && e.date <= lastSundayKey);

  const avgHRVThis = thisWeekHRV.length
    ? Math.round(thisWeekHRV.reduce((s, e) => s + e.value, 0) / thisWeekHRV.length)
    : null;
  const avgHRVLast = lastWeekHRV.length
    ? Math.round(lastWeekHRV.reduce((s, e) => s + e.value, 0) / lastWeekHRV.length)
    : null;

  const hrvDiff = avgHRVThis && avgHRVLast ? avgHRVThis - avgHRVLast : null;

  const stats = [
    {
      label: 'Workouts',
      value: thisWeekCount,
      unit: '',
      sub:
        workoutDiff > 0
          ? `+${workoutDiff} vs vorige week`
          : workoutDiff < 0
          ? `${workoutDiff} vs vorige week`
          : 'Gelijk aan vorige week',
      subColor: workoutDiff > 0 ? '#10b981' : workoutDiff < 0 ? '#ef4444' : '#64748b',
      color: '#6366f1',
    },
    {
      label: 'Hardlopen',
      value: Math.round(thisWeekKm * 10) / 10,
      unit: 'km',
      sub: 'Deze week',
      subColor: '#64748b',
      color: '#f97316',
    },
    {
      label: 'Trainingstijd',
      value: formatMinutes(thisWeekMin),
      unit: '',
      sub: 'Totaal deze week',
      subColor: '#64748b',
      color: '#a855f7',
    },
    {
      label: 'Gem. HRV',
      value: avgHRVThis ? `${avgHRVThis} ms` : '—',
      unit: '',
      sub:
        hrvDiff !== null
          ? `${hrvDiff > 0 ? '↑' : '↓'} ${Math.abs(hrvDiff)} ms vs vorige week`
          : 'Onvoldoende data',
      subColor:
        hrvDiff === null
          ? '#64748b'
          : hrvDiff > 0
          ? '#10b981'
          : '#ef4444',
      color: '#10b981',
    },
  ];

  return (
    <div
      className="rounded-xl border p-6 md:p-7"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center md:text-left">
            <p className="text-xs mb-1" style={{ color: '#64748b' }}>
              {s.label}
            </p>
            <p className="text-xl font-bold" style={{ color: s.color }}>
              {s.value}
              {s.unit && (
                <span className="text-sm font-normal ml-1" style={{ color: '#94a3b8' }}>
                  {s.unit}
                </span>
              )}
            </p>
            <p className="text-xs mt-0.5" style={{ color: s.subColor }}>
              {s.sub}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
