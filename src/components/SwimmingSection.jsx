import { useHealth } from '../context/HealthContext';

export default function SwimmingSection() {
  const { data } = useHealth();

  const sessions = data.workouts.filter((w) => w.name.includes('Zwemmen'));

  if (sessions.length === 0) return null;

  const totalDist = sessions.reduce((s, w) => s + (w.distance || 0), 0);
  const avgHR = sessions.filter((s) => s.avgHR).length > 0
    ? Math.round(sessions.filter((s) => s.avgHR).reduce((s, w) => s + w.avgHR, 0) / sessions.filter((s) => s.avgHR).length)
    : null;
  const totalKcal = sessions.filter((s) => s.kcal).reduce((s, w) => s + w.kcal, 0);
  const avgDur = Math.round(sessions.reduce((s, w) => s + w.duration, 0) / sessions.length);

  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
        Zwemmen
      </h2>
      <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {[
            { label: 'Totale sessies', value: sessions.length, color: '#06b6d4' },
            { label: 'Totale afstand', value: `${totalDist.toFixed(1)} km`, color: '#06b6d4' },
            { label: 'Gem. HR', value: avgHR ? `${avgHR} bpm` : '—', color: '#6366f1' },
            { label: 'Totale kcal', value: totalKcal > 0 ? `${totalKcal} kcal` : '—', color: '#f97316' },
          ].map((s) => (
            <div key={s.label} className="rounded-lg p-3 text-center" style={{ background: '#0a0b0f' }}>
              <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
              <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{s.label}</p>
            </div>
          ))}
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748b' }}>
          Sessieoverzicht
        </p>
        <div className="space-y-2">
          {sessions.map((s, i) => (
            <div key={i} className="flex items-center justify-between text-sm py-2 border-b" style={{ borderColor: '#1a1d26' }}>
              <span style={{ color: '#94a3b8' }}>
                {new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(new Date(s.date))}
              </span>
              <div className="flex gap-6">
                <span style={{ color: '#f1f5f9' }}>{s.duration} min</span>
                {s.distance && <span style={{ color: '#06b6d4' }}>{s.distance} km</span>}
                {s.avgHR && <span style={{ color: '#64748b' }}>{s.avgHR} bpm</span>}
                {s.kcal && <span style={{ color: '#f97316' }}>{s.kcal} kcal</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
