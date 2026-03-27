import { useHealth } from '../context/HealthContext';

const SPORT_COLOR = {
  'Buiten Rennen': '#f97316',
  'Binnen Rennen': '#fb923c',
  'Traditionele Krachttraining': '#a855f7',
  'Zwembad Zwemmen': '#06b6d4',
};

function getSportColor(name) {
  if (name?.includes('Rennen')) return SPORT_COLOR['Buiten Rennen'];
  if (SPORT_COLOR[name]) return SPORT_COLOR[name];
  return '#6366f1';
}

function getSportIcon(name) {
  if (name?.includes('Rennen')) return '🏃';
  if (name === 'Traditionele Krachttraining') return '💪';
  if (name?.includes('Zwem')) return '🏊';
  return '●';
}

const DAY_NAMES = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

export default function TrainingCalendar() {
  const { data } = useHealth();
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  // First day of month (0=Sun, 1=Mon …)
  const firstDay = new Date(year, month, 1);
  // Shift so Monday = 0
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Build map: "YYYY-MM-DD" -> best workout
  const workoutMap = {};
  data.workouts.forEach((w) => {
    const key = w.date?.slice(0, 10);
    if (!key) return;
    // Prefer runs, then strength, then whatever
    const existing = workoutMap[key];
    if (!existing) {
      workoutMap[key] = w;
    } else if (w.name?.includes('Rennen')) {
      workoutMap[key] = w;
    }
  });

  function padDate(d) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Build grid cells
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div
      className="rounded-xl border p-5 md:p-6"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      {/* Month heading */}
      <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
        {new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric' }).format(today)}
      </p>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_NAMES.map((n) => (
          <div key={n} className="text-center text-xs py-1" style={{ color: '#374151' }}>
            {n}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} />;
          }

          const dateKey = padDate(day);
          const workout = workoutMap[dateKey];
          const isToday = dateKey === todayKey;
          const isFuture = dateKey > todayKey;

          let bg = '#1e2130'; // rest day
          let opacity = 1;
          if (isFuture) {
            bg = '#0e1018';
            opacity = 0.5;
          } else if (workout) {
            bg = getSportColor(workout.name) + '33'; // ~20% opacity tint
          }

          return (
            <div
              key={dateKey}
              className="relative rounded-md flex flex-col items-center justify-center"
              style={{
                background: bg,
                aspectRatio: '1',
                opacity,
                border: isToday ? '2px solid #f1f5f9' : '2px solid transparent',
                minHeight: '32px',
              }}
            >
              <span
                className="text-xs leading-none"
                style={{
                  color: isToday
                    ? '#f1f5f9'
                    : workout
                    ? getSportColor(workout.name)
                    : '#374151',
                  fontWeight: isToday ? '700' : '400',
                  fontSize: '10px',
                }}
              >
                {day}
              </span>
              {workout && !isFuture && (
                <span style={{ fontSize: '9px', lineHeight: 1, marginTop: '1px' }}>
                  {getSportIcon(workout.name)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t" style={{ borderColor: '#1e2130' }}>
        {[
          { label: 'Hardlopen', color: '#f97316', icon: '🏃' },
          { label: 'Kracht', color: '#a855f7', icon: '💪' },
          { label: 'Zwemmen', color: '#06b6d4', icon: '🏊' },
          { label: 'Overig', color: '#6366f1', icon: '●' },
          { label: 'Rust', color: '#1e2130', icon: null },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ background: item.color }}
            />
            <span className="text-xs" style={{ color: '#64748b' }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
