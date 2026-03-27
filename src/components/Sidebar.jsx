import { useHealth } from '../context/HealthContext';
import {
  LineChart, Line, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

function formatSleep(h) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${hh}u ${mm}m`;
}

function Trend({ current, previous, invert = false }) {
  if (!previous || !current) return <Minus size={12} style={{ color: '#64748b' }} />;
  const better = invert ? current < previous : current > previous;
  const worse = invert ? current > previous : current < previous;
  if (better) return <TrendingUp size={12} style={{ color: '#10b981' }} />;
  if (worse) return <TrendingDown size={12} style={{ color: '#ef4444' }} />;
  return <Minus size={12} style={{ color: '#64748b' }} />;
}

export default function Sidebar() {
  const { data } = useHealth();
  const { hrv, rhr, spo2, sleep, weight } = data;

  const latestHRV = hrv.length > 0 ? hrv[hrv.length - 1].value : null;
  const prevHRV = hrv.length > 1 ? hrv[hrv.length - 2].value : null;

  const latestRHR = rhr.length > 0 ? rhr[rhr.length - 1].value : null;
  const prevRHR = rhr.length > 1 ? rhr[rhr.length - 2].value : null;

  const latestSpO2 = spo2.length > 0 ? spo2[spo2.length - 1].value : null;
  const latestSleep = sleep.length > 0 ? sleep[sleep.length - 1].value : null;
  const prevSleep = sleep.length > 1 ? sleep[sleep.length - 2].value : null;

  const latestWeight = weight.length > 0 ? weight[weight.length - 1].value : null;

  // 7-day HRV sparkline
  const sparklineData = hrv.slice(-7).map((e, i) => ({ i, v: e.value }));

  const vitals = [
    {
      label: 'HRV',
      value: latestHRV ? `${latestHRV.toFixed(0)} ms` : '—',
      trend: <Trend current={latestHRV} previous={prevHRV} />,
      color: '#10b981',
    },
    {
      label: 'RHR',
      value: latestRHR ? `${latestRHR} bpm` : '—',
      trend: <Trend current={latestRHR} previous={prevRHR} invert />,
      color: '#6366f1',
    },
    {
      label: 'SpO2',
      value: latestSpO2 ? `${latestSpO2.toFixed(1)}%` : '—',
      trend: null,
      color: '#06b6d4',
    },
    {
      label: 'Slaap',
      value: latestSleep ? formatSleep(latestSleep) : '—',
      trend: <Trend current={latestSleep} previous={prevSleep} />,
      color: '#a855f7',
    },
    {
      label: 'Gewicht',
      value: latestWeight ? `${latestWeight} kg` : '—',
      trend: null,
      color: '#f97316',
    },
  ];

  return (
    <aside
      className="flex-shrink-0 flex flex-col gap-7 border-r"
      style={{
        width: '290px',
        padding: '24px 28px 24px 24px',
        background: '#0e1018',
        borderColor: '#1e2130',
        position: 'sticky',
        top: '61px',
        height: 'calc(100vh - 61px)',
        overflowY: 'auto',
      }}
    >
      {/* Avatar */}
      <div className="flex flex-col items-center gap-3 pt-2">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold"
          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff' }}
        >
          MR
        </div>
        <div className="text-center">
          <p className="font-semibold" style={{ color: '#f1f5f9' }}>Maurice</p>
          <p className="text-xs" style={{ color: '#64748b' }}>Gezondheid &amp; Sport</p>
        </div>
      </div>

      {/* Divider */}
      <div className="py-1"><div className="h-px" style={{ background: '#1e2130' }} /></div>

      {/* Vitals */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
          Vandaag
        </p>
        <div className="space-y-4">
          {vitals.map((v) => (
            <div key={v.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: v.color }} />
                <span className="text-sm" style={{ color: '#64748b' }}>{v.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>{v.value}</span>
                {v.trend}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="py-1"><div className="h-px" style={{ background: '#1e2130' }} /></div>

      {/* HRV Sparkline */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
          HRV – 7 dagen
        </p>
        {sparklineData.length > 0 ? (
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={sparklineData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-xs" style={{ color: '#374151' }}>Geen data</p>
        )}
        <div className="flex justify-between mt-1">
          {sparklineData.map((d, i) => (
            <span key={i} className="text-xs" style={{ color: '#374151' }}>{d.v}</span>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="py-1"><div className="h-px" style={{ background: '#1e2130' }} /></div>

      {/* Quick stats */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
          Deze maand
        </p>
        <div className="space-y-3">
          {[
            { label: 'Workouts', value: data.workouts.filter((w) => w.date >= '2026-03-01').length },
            {
              label: 'Hardloopkm',
              value:
                Math.round(
                  data.workouts
                    .filter((w) => w.date >= '2026-03-01' && w.name.includes('Rennen') && w.distance)
                    .reduce((s, w) => s + (w.distance || 0), 0)
                ) + ' km',
            },
            {
              label: 'Krachttraining',
              value: data.workouts.filter(
                (w) => w.date >= '2026-03-01' && w.name === 'Traditionele Krachttraining'
              ).length + 'x',
            },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between">
              <span className="text-sm" style={{ color: '#64748b' }}>{s.label}</span>
              <span className="text-sm font-semibold" style={{ color: '#f1f5f9' }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
