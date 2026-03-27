import { useHealth } from '../context/HealthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

function getWeekLabel(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(new Date(dateStr).setDate(diff));
  return `${mon.getDate()}/${mon.getMonth() + 1}`;
}

export default function StrengthSection() {
  const { data } = useHealth();

  const sessions = data.workouts.filter((w) => w.name === 'Traditionele Krachttraining');

  if (sessions.length === 0) return null;

  const thisMonth = sessions.filter((w) => w.date >= '2026-03-01');
  const avgDur = sessions.length > 0
    ? Math.round(sessions.reduce((s, w) => s + w.duration, 0) / sessions.length)
    : 0;

  // Weekly frequency
  const weekMap = {};
  for (const s of sessions) {
    const wk = getWeekLabel(s.date);
    if (!weekMap[wk]) weekMap[wk] = { week: wk, sessies: 0 };
    weekMap[wk].sessies++;
  }
  const weekData = Object.values(weekMap).sort((a, b) => {
    const [ad, am] = a.week.split('/').map(Number);
    const [bd, bm] = b.week.split('/').map(Number);
    if (am !== bm) return am - bm;
    return ad - bd;
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#1a1d2e', border: '1px solid #1e2130' }}>
        <p style={{ color: '#64748b' }}>Week {label}</p>
        <p style={{ color: '#a855f7' }}>{payload[0]?.value} sessie(s)</p>
      </div>
    );
  };

  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
        Krachttraining
      </h2>
      <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Stats */}
          <div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              {[
                { label: 'Totale sessies', value: sessions.length },
                { label: 'Deze maand', value: thisMonth.length },
                { label: 'Gem. duur', value: `${avgDur} min` },
                { label: 'Gem. kcal', value: `${Math.round(sessions.filter(s => s.kcal).reduce((sum, s) => sum + s.kcal, 0) / sessions.filter(s => s.kcal).length || 0)} kcal` },
              ].map((s) => (
                <div key={s.label} className="rounded-lg p-3" style={{ background: '#0a0b0f' }}>
                  <p className="text-xl font-black" style={{ color: '#a855f7' }}>{s.value}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Recent sessions */}
            <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748b' }}>
              Recente sessies
            </p>
            <div className="space-y-2">
              {sessions.slice(0, 5).map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span style={{ color: '#94a3b8' }}>
                    {new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(new Date(s.date))}
                  </span>
                  <div className="flex gap-4">
                    <span style={{ color: '#f1f5f9' }}>{s.duration} min</span>
                    {s.kcal && <span style={{ color: '#64748b' }}>{s.kcal} kcal</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Frequency chart */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
              Sessies per week
            </p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weekData} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#374151' }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#374151' }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                  domain={[0, 3]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="sessies" fill="#a855f7" fillOpacity={0.8} radius={[3, 3, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
