import { useHealth } from '../context/HealthContext';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

function Sparkline({ data, color }) {
  if (!data || data.length < 2) return null;
  const sparkData = data.slice(-14).map((d, i) => ({ i, v: d.value }));
  return (
    <ResponsiveContainer width="100%" height={36}>
      <LineChart data={sparkData}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function TrendBadge({ current, reference, invert = false, suffix = '' }) {
  if (!current || !reference) return null;
  const diff = current - reference;
  const pct = Math.abs(Math.round((diff / reference) * 100));
  const better = invert ? diff < 0 : diff > 0;
  const worse = invert ? diff > 0 : diff < 0;

  if (Math.abs(diff) < 0.5) {
    return (
      <div className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full" style={{ background: '#1a1d26', color: '#64748b' }}>
        <Minus size={10} />
        Stabiel
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
      style={{
        background: better ? '#052e16' : '#450a0a',
        color: better ? '#10b981' : '#ef4444',
      }}
    >
      {better ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {pct}% {better ? '▲' : '▼'}
    </div>
  );
}

function StatusBadge({ value, thresholds, labels, colors, suffix = '' }) {
  if (!value) return null;
  let idx = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (value >= thresholds[i]) idx = i;
  }
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-medium"
      style={{ background: `${colors[idx]}20`, color: colors[idx] }}
    >
      {labels[idx]}
    </span>
  );
}

function MetricCard({ title, value, suffix, color, sparkData, trend, badge, secondary }) {
  return (
    <div
      className="rounded-xl border p-5 card-hover"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      <div className="flex items-start justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#64748b' }}>{title}</p>
        {badge}
      </div>

      <div className="flex items-baseline gap-1 mb-3">
        <span className="text-2xl font-black" style={{ color }}>{value ?? '—'}</span>
        {value && <span className="text-sm" style={{ color: '#374151' }}>{suffix}</span>}
      </div>

      {secondary && (
        <p className="text-xs mb-2" style={{ color: '#374151' }}>{secondary}</p>
      )}

      {sparkData && <Sparkline data={sparkData} color={color} />}

      {trend && <div className="mt-2">{trend}</div>}
    </div>
  );
}

function formatSleep(h) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${hh}u ${mm}m`;
}

export default function MetricsGrid() {
  const { data } = useHealth();
  const { hrv, rhr, spo2, sleep, vo2, weight } = data;

  const latestHRV = hrv.length > 0 ? hrv[hrv.length - 1].value.toFixed(0) : null;
  const prevHRV = hrv.length > 7 ? (hrv.slice(-8, -1).reduce((s, e) => s + e.value, 0) / 7).toFixed(0) : null;

  const latestRHR = rhr.length > 0 ? rhr[rhr.length - 1].value : null;
  const prevRHR = rhr.length > 7 ? (rhr.slice(-8, -1).reduce((s, e) => s + e.value, 0) / 7) : null;

  const latestSpO2 = spo2.length > 0 ? spo2[spo2.length - 1].value.toFixed(1) : null;

  const latestVO2 = vo2.length > 0 ? vo2[vo2.length - 1].value : null;
  const prevVO2 = vo2.length > 1 ? vo2[vo2.length - 2].value : null;

  const avg7Sleep = sleep.length >= 7
    ? (sleep.slice(-7).reduce((s, e) => s + e.value, 0) / 7)
    : sleep.length > 0
    ? sleep.reduce((s, e) => s + e.value, 0) / sleep.length
    : null;

  const latestWeight = weight.length > 0 ? weight[weight.length - 1].value : null;
  const prevWeight = weight.length > 1 ? weight[weight.length - 2].value : null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      <MetricCard
        title="HRV"
        value={latestHRV}
        suffix="ms"
        color="#10b981"
        sparkData={hrv}
        trend={
          <TrendBadge
            current={latestHRV ? Number(latestHRV) : null}
            reference={prevHRV ? Number(prevHRV) : null}
            suffix="ms"
          />
        }
        badge={
          <StatusBadge
            value={latestHRV ? Number(latestHRV) : null}
            thresholds={[0, 40, 60, 80]}
            labels={['Laag', 'Normaal', 'Goed', 'Uitstekend']}
            colors={['#ef4444', '#eab308', '#10b981', '#6366f1']}
          />
        }
        secondary={prevHRV ? `7d gem: ${prevHRV} ms` : null}
      />

      <MetricCard
        title="Rustpols (RHR)"
        value={latestRHR}
        suffix="bpm"
        color="#6366f1"
        sparkData={rhr}
        trend={
          <TrendBadge
            current={latestRHR}
            reference={prevRHR}
            invert
          />
        }
        badge={
          <StatusBadge
            value={latestRHR}
            thresholds={[0, 45, 55, 65]}
            labels={['Uitstekend', 'Goed', 'Normaal', 'Hoog']}
            colors={['#6366f1', '#10b981', '#eab308', '#ef4444']}
          />
        }
        secondary={prevRHR ? `7d gem: ${prevRHR?.toFixed(0)} bpm` : null}
      />

      <MetricCard
        title="SpO2"
        value={latestSpO2}
        suffix="%"
        color="#06b6d4"
        sparkData={spo2}
        badge={
          <StatusBadge
            value={latestSpO2 ? Number(latestSpO2) : null}
            thresholds={[0, 95, 97, 99]}
            labels={['Laag', 'Normaal', 'Goed', 'Uitstekend']}
            colors={['#ef4444', '#eab308', '#10b981', '#06b6d4']}
          />
        }
      />

      <MetricCard
        title="VO2 Max"
        value={latestVO2}
        suffix=" ml/kg/min"
        color="#f97316"
        sparkData={vo2}
        trend={
          <TrendBadge current={latestVO2} reference={prevVO2} />
        }
        badge={
          <StatusBadge
            value={latestVO2}
            thresholds={[0, 35, 42, 50, 56]}
            labels={['Slecht', 'Redelijk', 'Goed', 'Zeer goed', 'Uitstekend']}
            colors={['#ef4444', '#eab308', '#10b981', '#6366f1', '#a855f7']}
          />
        }
      />

      <MetricCard
        title="Slaap"
        value={avg7Sleep ? avg7Sleep.toFixed(1) : null}
        suffix="u"
        color="#a855f7"
        sparkData={sleep}
        badge={
          <StatusBadge
            value={avg7Sleep}
            thresholds={[0, 6, 7, 8]}
            labels={['Tekort', 'Matig', 'Goed', 'Uitstekend']}
            colors={['#ef4444', '#eab308', '#10b981', '#a855f7']}
          />
        }
        secondary="Gemiddeld 7 dagen"
      />

      <MetricCard
        title="Gewicht"
        value={latestWeight}
        suffix=" kg"
        color="#f97316"
        sparkData={weight}
        trend={
          <TrendBadge current={latestWeight} reference={prevWeight} invert />
        }
        secondary={prevWeight ? `Vorig: ${prevWeight} kg` : null}
      />
    </div>
  );
}
