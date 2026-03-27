import { useHealth } from '../context/HealthContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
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
      <p style={{ color: '#a855f7' }}>Gewicht: {payload[0]?.value} kg</p>
    </div>
  );
};

export default function WeightChart() {
  const { data } = useHealth();
  const raw = [...(data.weight || [])].sort((a, b) => a.date.localeCompare(b.date));

  if (raw.length < 2) {
    return (
      <div
        className="rounded-xl border p-6 md:p-7 flex items-center justify-center"
        style={{ background: '#12151e', borderColor: '#1e2130', minHeight: '240px' }}
      >
        <p className="text-sm" style={{ color: '#374151' }}>
          Voeg meer weegmomenten toe
        </p>
      </div>
    );
  }

  const chartData = raw.map((d) => ({
    date: shortDate(d.date),
    value: Math.round(d.value * 10) / 10,
  }));

  const values = raw.map((d) => d.value);
  const minWeight = Math.min(...values);
  const maxWeight = Math.max(...values);
  const latest = raw[raw.length - 1];

  return (
    <div className="rounded-xl border p-6 md:p-7" style={{ background: '#12151e', borderColor: '#1e2130' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>Gewicht</h3>
          <p className="text-xs" style={{ color: '#64748b' }}>Trend over tijd · kg</p>
        </div>
        {latest && (
          <div className="text-right">
            <p className="text-xs" style={{ color: '#64748b' }}>Huidig</p>
            <p className="text-base font-bold" style={{ color: '#a855f7' }}>
              {Math.round(latest.value * 10) / 10} kg
            </p>
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: '#374151' }}
            tickLine={false}
            axisLine={false}
            interval={Math.floor(chartData.length / 6)}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#374151' }}
            tickLine={false}
            axisLine={false}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={minWeight}
            stroke="#10b981"
            strokeDasharray="4 4"
            strokeOpacity={0.5}
            label={{ value: `min ${Math.round(minWeight * 10) / 10}`, fill: '#10b981', fontSize: 9, position: 'insideBottomRight' }}
          />
          <ReferenceLine
            y={maxWeight}
            stroke="#ef4444"
            strokeDasharray="4 4"
            strokeOpacity={0.5}
            label={{ value: `max ${Math.round(maxWeight * 10) / 10}`, fill: '#ef4444', fontSize: 9, position: 'insideTopRight' }}
          />
          <Area
            type="monotone"
            dataKey="value"
            name="Gewicht"
            stroke="#a855f7"
            strokeWidth={2}
            fill="url(#weightGrad)"
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
