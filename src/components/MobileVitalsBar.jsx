import { useHealth } from '../context/HealthContext';

function formatSleep(h) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${hh}u${mm}m`;
}

export default function MobileVitalsBar() {
  const { data } = useHealth();
  const { hrv, rhr, spo2, sleep, weight } = data;

  const latestHRV = hrv.length > 0 ? hrv[hrv.length - 1].value : null;
  const latestRHR = rhr.length > 0 ? rhr[rhr.length - 1].value : null;
  const latestSpO2 = spo2.length > 0 ? spo2[spo2.length - 1].value : null;
  const latestSleep = sleep.length > 0 ? sleep[sleep.length - 1].value : null;
  const latestWeight = weight.length > 0 ? weight[weight.length - 1].value : null;

  const vitals = [
    {
      label: 'HRV',
      value: latestHRV ? `${latestHRV.toFixed(0)} ms` : '—',
      color: '#10b981',
    },
    {
      label: 'RHR',
      value: latestRHR ? `${latestRHR} bpm` : '—',
      color: '#6366f1',
    },
    {
      label: 'SpO2',
      value: latestSpO2 ? `${latestSpO2.toFixed(1)}%` : '—',
      color: '#06b6d4',
    },
    {
      label: 'Slaap',
      value: latestSleep ? formatSleep(latestSleep) : '—',
      color: '#a855f7',
    },
    {
      label: 'Gewicht',
      value: latestWeight ? `${latestWeight} kg` : '—',
      color: '#f97316',
    },
  ];

  return (
    <div
      className="flex overflow-x-auto gap-4 px-4 py-3 border-b"
      style={{
        background: '#0e1018',
        borderColor: '#1e2130',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      {vitals.map((v) => (
        <div
          key={v.label}
          className="flex items-center gap-2 flex-shrink-0 rounded-lg px-3 py-2"
          style={{ background: '#12151e', border: '1px solid #1e2130' }}
        >
          <div
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: v.color }}
          />
          <span className="text-xs" style={{ color: '#64748b' }}>{v.label}</span>
          <span className="text-xs font-bold" style={{ color: '#f1f5f9' }}>{v.value}</span>
        </div>
      ))}
    </div>
  );
}
