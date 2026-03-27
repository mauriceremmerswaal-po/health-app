import { useHealth } from '../context/HealthContext';
import {
  AreaChart, Area, Line, ComposedChart, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';

function movingAverage(data, window = 7) {
  return data.map((d, i) => {
    if (i < window - 1) return { ...d, ma: null };
    const slice = data.slice(i - window + 1, i + 1);
    const avg = slice.reduce((s, e) => s + e.value, 0) / window;
    return { ...d, ma: Math.round(avg * 10) / 10 };
  });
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
          {p.name}: {p.value} ms
        </p>
      ))}
    </div>
  );
};

export default function HRVChart() {
  const { data } = useHealth();
  const raw = data.hrv.slice(-30);
  const chartData = movingAverage(raw).map((d) => ({
    ...d,
    date: shortDate(d.date),
  }));

  const avg = raw.length > 0
    ? Math.round(raw.reduce((s, e) => s + e.value, 0) / raw.length)
    : null;

  return (
    <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>HRV Trend</h3>
          <p className="text-xs" style={{ color: '#64748b' }}>30 dagen · ms</p>
        </div>
        {avg && (
          <div className="text-right">
            <p className="text-xs" style={{ color: '#64748b' }}>Gem. 30d</p>
            <p className="text-base font-bold" style={{ color: '#10b981' }}>{avg} ms</p>
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="hrvGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: '#374151' }}
            tickLine={false}
            axisLine={false}
            interval={6}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#374151' }}
            tickLine={false}
            axisLine={false}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          {avg && (
            <ReferenceLine
              y={avg}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
            />
          )}
          <Area
            type="monotone"
            dataKey="value"
            name="HRV"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#hrvGrad)"
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="ma"
            name="7d gem."
            stroke="#6ee7b7"
            strokeWidth={1.5}
            strokeDasharray="4 2"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
