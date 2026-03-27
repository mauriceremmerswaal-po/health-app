import { useHealth } from '../context/HealthContext';
import { computeAdvice } from '../utils/exerciseLogic';
import { Zap, Wind, Activity, Moon, CheckCircle } from 'lucide-react';

function ScoreBar({ label, value, max, color }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span style={{ color: '#64748b' }}>{label}</span>
        <span style={{ color: '#94a3b8' }}>{value}/{max}</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: '#1e2130' }}>
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

const LevelIcon = ({ level, color }) => {
  const size = 56;
  if (level === 'rust') return <Moon size={size} style={{ color }} />;
  if (level === 'licht') return <Wind size={size} style={{ color }} />;
  if (level === 'matig') return <Activity size={size} style={{ color }} />;
  return <Zap size={size} style={{ color }} />;
};

export default function TrainingAdvice() {
  const { data } = useHealth();
  const advice = computeAdvice(data);
  const { hrv, rhr, sleep } = data;

  const m = advice.metrics;
  const avg7HRV = hrv.length >= 7
    ? (hrv.slice(-7).reduce((s, e) => s + e.value, 0) / 7).toFixed(0)
    : null;

  return (
    <div
      className="rounded-xl border p-5 animate-fade-in"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      <div className="flex items-start gap-6">
        {/* Left: icon + level */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0" style={{ minWidth: '120px' }}>
          <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center"
            style={{ background: `${advice.color}18`, border: `1px solid ${advice.color}30` }}
          >
            <LevelIcon level={advice.level} color={advice.color} />
          </div>
          <div
            className="px-3 py-1 rounded-full text-xs font-bold tracking-widest"
            style={{ background: `${advice.color}20`, color: advice.color }}
          >
            {advice.label}
          </div>
          <div
            className="text-3xl font-black"
            style={{ color: advice.color }}
          >
            {advice.score}
            <span className="text-lg font-normal" style={{ color: '#374151' }}>/100</span>
          </div>
        </div>

        {/* Middle: explanation + suggestion */}
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold mb-2" style={{ color: '#f1f5f9' }}>
            Training advies voor vandaag
          </h3>
          <p className="text-sm mb-4" style={{ color: '#94a3b8', lineHeight: '1.6' }}>
            {advice.explanation}
          </p>

          <div
            className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4"
            style={{ background: `${advice.color}12`, border: `1px solid ${advice.color}25` }}
          >
            <div>
              <p className="text-xs font-semibold" style={{ color: advice.color }}>Aanbevolen workout</p>
              <p className="text-sm font-medium mt-0.5" style={{ color: '#f1f5f9' }}>{advice.suggestion}</p>
              <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>
                {advice.duration} &bull; {advice.zone}
              </p>
            </div>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-2 gap-3">
            <ScoreBar label="HRV score" value={m.hrvScore} max={40} color="#10b981" />
            <ScoreBar label="RHR score" value={m.rhrScore} max={30} color="#6366f1" />
            <ScoreBar label="Slaap score" value={m.sleepScore} max={20} color="#a855f7" />
            <ScoreBar label="Belasting score" value={m.loadScore} max={10} color="#f97316" />
          </div>
        </div>

        {/* Right: stats + tips */}
        <div className="flex-shrink-0" style={{ minWidth: '180px' }}>
          {/* Key vitals */}
          <div className="space-y-2 mb-4">
            {m.todayHRV && (
              <div className="flex justify-between text-sm">
                <span style={{ color: '#64748b' }}>HRV vandaag</span>
                <span className="font-semibold" style={{ color: '#10b981' }}>{m.todayHRV.toFixed(0)} ms</span>
              </div>
            )}
            {avg7HRV && (
              <div className="flex justify-between text-sm">
                <span style={{ color: '#64748b' }}>HRV gemiddeld</span>
                <span className="font-semibold" style={{ color: '#f1f5f9' }}>{avg7HRV} ms</span>
              </div>
            )}
            {m.todayRHR && (
              <div className="flex justify-between text-sm">
                <span style={{ color: '#64748b' }}>RHR vandaag</span>
                <span className="font-semibold" style={{ color: '#6366f1' }}>{m.todayRHR} bpm</span>
              </div>
            )}
            {m.lastSleep && (
              <div className="flex justify-between text-sm">
                <span style={{ color: '#64748b' }}>Slaap</span>
                <span className="font-semibold" style={{ color: '#a855f7' }}>{m.lastSleep.toFixed(1)}u</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span style={{ color: '#64748b' }}>Zware sessies (72u)</span>
              <span className="font-semibold" style={{ color: m.recentHard > 1 ? '#ef4444' : '#f1f5f9' }}>
                {m.recentHard}x
              </span>
            </div>
          </div>

          <div className="h-px mb-3" style={{ background: '#1e2130' }} />

          {/* Tips */}
          <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748b' }}>
            Tips voor vandaag
          </p>
          <div className="space-y-1.5">
            {advice.tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle size={12} className="flex-shrink-0 mt-0.5" style={{ color: advice.color }} />
                <p className="text-xs" style={{ color: '#94a3b8' }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
