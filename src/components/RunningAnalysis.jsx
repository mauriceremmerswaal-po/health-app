import { useHealth } from '../context/HealthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

function formatPace(minPerKm) {
  if (!minPerKm) return '—';
  const m = Math.floor(minPerKm);
  const s = Math.round((minPerKm - m) * 60);
  return `${m}:${s.toString().padStart(2, '0')} /km`;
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
      <p style={{ color: '#f97316' }}>Tempo: {formatPace(payload[0]?.value)}</p>
    </div>
  );
};

export default function RunningAnalysis() {
  const { data } = useHealth();

  const runs = data.workouts
    .filter((w) => (w.name === 'Buiten Rennen' || w.name === 'Binnen Rennen') && w.distance)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (runs.length === 0) return null;

  const totalKm = runs.reduce((s, w) => s + (w.distance || 0), 0);
  const longestRun = runs.reduce((best, w) => (!best || w.distance > best.distance ? w : best), null);
  const fastestPace = runs.reduce((best, w) => {
    const p = w.duration / w.distance;
    if (!best) return { pace: p, run: w };
    return p < best.pace ? { pace: p, run: w } : best;
  }, null);

  const paceData = runs.slice(-15).map((w) => ({
    date: shortDate(w.date),
    pace: Math.round((w.duration / w.distance) * 10) / 10,
  }));

  // HR zones (rough estimate based on max HR 194)
  const maxHR = 194;
  const zoneBreaks = [0, 0.6, 0.7, 0.8, 0.9, 1.0].map((f) => f * maxHR);

  const zoneData = [
    { name: 'Zone 1', pct: 0 },
    { name: 'Zone 2', pct: 0 },
    { name: 'Zone 3', pct: 0 },
    { name: 'Zone 4', pct: 0 },
    { name: 'Zone 5', pct: 0 },
  ];
  let totalRuns = 0;
  for (const r of runs) {
    if (!r.avgHR) continue;
    totalRuns++;
    const hr = r.avgHR;
    if (hr < zoneBreaks[1]) zoneData[0].pct++;
    else if (hr < zoneBreaks[2]) zoneData[1].pct++;
    else if (hr < zoneBreaks[3]) zoneData[2].pct++;
    else if (hr < zoneBreaks[4]) zoneData[3].pct++;
    else zoneData[4].pct++;
  }
  if (totalRuns > 0) {
    zoneData.forEach((z) => (z.pct = Math.round((z.pct / totalRuns) * 100)));
  }

  const zoneColors = ['#06b6d4', '#10b981', '#eab308', '#f97316', '#ef4444'];

  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
        Hardloopanalyse
      </h2>
      <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
        {/* Top stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Totale runs', value: runs.length, suffix: '', color: '#f97316' },
            { label: 'Totale afstand', value: totalKm.toFixed(0), suffix: ' km', color: '#f97316' },
            {
              label: 'Langste run',
              value: longestRun ? longestRun.distance.toFixed(1) : '—',
              suffix: ' km',
              color: '#f97316',
            },
            {
              label: 'Beste tempo',
              value: fastestPace ? formatPace(fastestPace.pace) : '—',
              suffix: '',
              color: '#6366f1',
            },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-xl font-black" style={{ color: s.color }}>
                {s.value}{s.suffix}
              </p>
              <p className="text-xs mt-1" style={{ color: '#64748b' }}>{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pace chart */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
              Tempo per run (min/km)
            </p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={paceData} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#374151' }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#374151' }}
                  tickLine={false}
                  axisLine={false}
                  reversed
                  domain={['auto', 'auto']}
                  tickFormatter={(v) => formatPace(v)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="pace" fill="#f97316" fillOpacity={0.8} radius={[3, 3, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* HR Zones */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
              HR-zones verdeling
            </p>
            <div className="space-y-3">
              {zoneData.map((z, i) => (
                <div key={z.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: '#64748b' }}>{z.name}</span>
                    <span style={{ color: '#94a3b8' }}>{z.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: '#1e2130' }}>
                    <div
                      className="h-2 rounded-full"
                      style={{ width: `${z.pct}%`, background: zoneColors[i] }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs mt-3" style={{ color: '#374151' }}>
              Gebaseerd op gem. HR per run (max HR: {maxHR} bpm)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
