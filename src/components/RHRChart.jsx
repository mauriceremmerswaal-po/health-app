import { useHealth } from '../context/HealthContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';

function shortDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#1a1d2e', border: '1px solid #1e2130' }}>
      <p className="mb-1" style={{ color: '#64748b' }}>{label}</p>
      <p style={{ color: '#6366f1' }}>RHR: {payload[0]?.value} bpm</p>
    </div>
  );
};

export default function RHRChart() {
  const { data } = useHealth();
  const raw = data.rhr.slice(-30);

  const chartData = raw.map((e) => ({
    date: shortDate(e.date),
    value: e.value,
  }));

  const avg = raw.length > 0
    ? Math.round(raw.reduce((s, e) => s + e.value, 0) / raw.length)
    : null;

  const latest = raw.length > 0 ? raw[raw.length - 1].value : null;

  return (
    <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>Rustpols (RHR)</h3>
          <p className="text-xs" style={{ color: '#64748b' }}>30 dagen · bpm</p>
        </div>
        <div className="text-right">
          {latest && (
            <p className="text-base font-bold" style={{ color: '#6366f1' }}>{latest} bpm</p>
          )}
          {avg && (
            <p className="text-xs" style={{ color: '#64748b' }}>gem. {avg} bpm</p>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="rhrGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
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
              stroke="#6366f1"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
            />
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#rhrGrad)"
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
