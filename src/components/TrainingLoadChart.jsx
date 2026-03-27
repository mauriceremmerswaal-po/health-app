import { useHealth } from '../context/HealthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

function getWeekLabel(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(d.setDate(diff));
  return `${mon.getDate()}/${mon.getMonth() + 1}`;
}

const SPORT_COLORS = {
  Hardlopen: '#f97316',
  Krachttraining: '#a855f7',
  Zwemmen: '#06b6d4',
  Fietsen: '#3b82f6',
  Overig: '#64748b',
};

function sportCategory(name) {
  if (name.includes('Rennen')) return 'Hardlopen';
  if (name === 'Traditionele Krachttraining') return 'Krachttraining';
  if (name.includes('Zwemmen')) return 'Zwemmen';
  if (name.includes('Fietsen')) return 'Fietsen';
  return 'Overig';
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + (p.value || 0), 0);
  return (
    <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#1a1d2e', border: '1px solid #1e2130' }}>
      <p className="mb-1 font-semibold" style={{ color: '#94a3b8' }}>Week {label}</p>
      {payload.map((p) => p.value > 0 && (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {p.value} min
        </p>
      ))}
      <p className="mt-1 font-semibold" style={{ color: '#f1f5f9' }}>Totaal: {total} min</p>
    </div>
  );
};

export default function TrainingLoadChart() {
  const { data } = useHealth();

  // Group by week
  const weekMap = {};
  for (const w of data.workouts) {
    const wk = getWeekLabel(w.date);
    if (!weekMap[wk]) weekMap[wk] = { week: wk, Hardlopen: 0, Krachttraining: 0, Zwemmen: 0, Fietsen: 0, Overig: 0 };
    const cat = sportCategory(w.name);
    weekMap[wk][cat] += Math.round(w.duration);
  }

  const chartData = Object.values(weekMap).sort((a, b) => {
    const [ad, am] = a.week.split('/').map(Number);
    const [bd, bm] = b.week.split('/').map(Number);
    if (am !== bm) return am - bm;
    return ad - bd;
  });

  return (
    <div className="rounded-xl border p-5 md:p-6" style={{ background: '#12151e', borderColor: '#1e2130' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>Trainingsbelasting</h3>
          <p className="text-xs" style={{ color: '#64748b' }}>Wekelijks volume per sport (min)</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#374151' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#374151' }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="Hardlopen" stackId="a" fill={SPORT_COLORS.Hardlopen} radius={[0, 0, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="Krachttraining" stackId="a" fill={SPORT_COLORS.Krachttraining} isAnimationActive={false} />
          <Bar dataKey="Zwemmen" stackId="a" fill={SPORT_COLORS.Zwemmen} isAnimationActive={false} />
          <Bar dataKey="Fietsen" stackId="a" fill={SPORT_COLORS.Fietsen} isAnimationActive={false} />
          <Bar dataKey="Overig" stackId="a" fill={SPORT_COLORS.Overig} radius={[3, 3, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-2">
        {Object.entries(SPORT_COLORS).map(([name, color]) => (
          <div key={name} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: color }} />
            <span className="text-xs" style={{ color: '#64748b' }}>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
