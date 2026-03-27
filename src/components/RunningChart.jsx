import { useHealth } from '../context/HealthContext';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

function paceMin(distance, duration) {
  if (!distance || !duration || distance === 0) return null;
  return Math.round((duration / distance) * 10) / 10;
}

function formatPace(minPerKm) {
  if (!minPerKm) return '—';
  const m = Math.floor(minPerKm);
  const s = Math.round((minPerKm - m) * 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function shortDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#1a1d2e', border: '1px solid #1e2130' }}>
      <p className="mb-1" style={{ color: '#64748b' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {p.dataKey === 'pace' ? `${formatPace(p.value)}/km` : `${p.value} km`}
        </p>
      ))}
    </div>
  );
};

export default function RunningChart() {
  const { data } = useHealth();

  const runs = data.workouts
    .filter((w) => (w.name === 'Buiten Rennen' || w.name === 'Binnen Rennen') && w.distance)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-15)
    .map((w) => ({
      date: shortDate(w.date),
      dist: w.distance,
      pace: paceMin(w.distance, w.duration),
    }));

  if (runs.length === 0) {
    return (
      <div className="rounded-xl border p-6 md:p-7 flex items-center justify-center" style={{ background: '#12151e', borderColor: '#1e2130', height: '240px' }}>
        <p className="text-sm" style={{ color: '#374151' }}>Geen hardloopdata</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>Hardloopprestaties</h3>
          <p className="text-xs" style={{ color: '#64748b' }}>Afstand (km) & tempo (min/km)</p>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm" style={{ background: '#f97316' }} />
            <span style={{ color: '#64748b' }}>Afstand</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-0.5" style={{ background: '#6366f1' }} />
            <span style={{ color: '#64748b' }}>Tempo</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <ComposedChart data={runs} margin={{ top: 5, right: 30, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#374151' }} tickLine={false} axisLine={false} />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 10, fill: '#374151' }}
            tickLine={false}
            axisLine={false}
            domain={[0, 'auto']}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 10, fill: '#374151' }}
            tickLine={false}
            axisLine={false}
            domain={['auto', 'auto']}
            reversed
            tickFormatter={(v) => formatPace(v)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            yAxisId="left"
            dataKey="dist"
            name="Afstand"
            fill="#f97316"
            fillOpacity={0.8}
            radius={[3, 3, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="pace"
            name="Tempo"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ fill: '#6366f1', r: 3 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
