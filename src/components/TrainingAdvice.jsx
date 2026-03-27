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

const LevelIcon = ({ level, color, size = 56 }) => {
  if (level === 'rust') return <Moon size={size} style={{ color }} />;
  if (level === 'licht') return <Wind size={size} style={{ color }} />;
  if (level === 'matig') return <Activity size={size} style={{ color }} />;
  return <Zap size={size} style={{ color }} />;
};

export default function TrainingAdvice() {
  const { data } = useHealth();
  const advice = computeAdvice(data);
  const { hrv } = data;

  const m = advice.metrics;
  const avg7HRV = hrv.length >= 7
    ? (hrv.slice(-7).reduce((s, e) => s + e.value, 0) / 7).toFixed(0)
    : null;

  return (
    <div
      className="rounded-xl border p-4 md:p-5 animate-fade-in"
      style={{ background: '#12151e', borderColor: '#1e2130' }}
    >
      {/* ── MOBILE layout ── */}
      <div className="md:hidden space-y-5">
        {/* Top row: icon + badge + score + workout summary */}
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center"
            style={{ background: `${advice.color}25`, border: `1px solid ${advice.color}55` }}
          >
            <LevelIcon level={advice.level} color={advice.color} size={24} />
          </div>
          <div>
            <span
              className="inline-block px-2 py-0.5 rounded-full text-xs font-bold tracking-widest mb-0.5"
              style={{ background: `${advice.color}25`, color: advice.color }}
            >
              {advice.label}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black" style={{ color: advice.color }}>{advice.score}</span>
              <span className="text-sm" style={{ color: '#374151' }}>/100</span>
            </div>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs" style={{ color: '#64748b' }}>Vandaag</p>
            <p className="text-xs font-medium mt-0.5" style={{ color: '#f1f5f9' }}>{advice.duration}</p>
            <p className="text-xs" style={{ color: '#64748b' }}>{advice.zone}</p>
          </div>
        </div>

        {/* Explanation */}
        <p className="text-sm" style={{ color: '#94a3b8', lineHeight: '1.6' }}>
          {advice.explanation}
        </p>

        {/* Suggestion box */}
        <div
          className="px-5 py-4 rounded-lg"
          style={{ background: `${advice.color}12`, border: `1px solid ${advice.color}25` }}
        >
          <p className="text-xs font-semibold" style={{ color: advice.color }}>Aanbevolen workout</p>
          <p className="text-sm font-medium mt-0.5" style={{ color: '#f1f5f9' }}>{advice.suggestion}</p>
          <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{advice.duration} &bull; {advice.zone}</p>
        </div>

        {/* Score bars 2-col */}
        <div className="grid grid-cols-2 gap-4">
          <ScoreBar label="HRV score" value={m.hrvScore} max={40} color="#10b981" />
          <ScoreBar label="RHR score" value={m.rhrScore} max={30} color="#6366f1" />
          <ScoreBar label="Slaap score" value={m.sleepScore} max={20} color="#a855f7" />
          <ScoreBar label="Belasting" value={m.loadScore} max={10} color="#f97316" />
        </div>

        {/* Stats 2-col grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
          {m.todayHRV && <>
            <span className="text-xs" style={{ color: '#64748b' }}>HRV vandaag</span>
            <span className="text-xs font-semibold text-right" style={{ color: '#10b981' }}>{m.todayHRV.toFixed(0)} ms</span>
          </>}
          {avg7HRV && <>
            <span className="text-xs" style={{ color: '#64748b' }}>HRV gemiddeld</span>
            <span className="text-xs font-semibold text-right" style={{ color: '#f1f5f9' }}>{avg7HRV} ms</span>
          </>}
          {m.todayRHR && <>
            <span className="text-xs" style={{ color: '#64748b' }}>RHR vandaag</span>
            <span className="text-xs font-semibold text-right" style={{ color: '#6366f1' }}>{m.todayRHR} bpm</span>
          </>}
          {m.lastSleep && <>
            <span className="text-xs" style={{ color: '#64748b' }}>Slaap</span>
            <span className="text-xs font-semibold text-right" style={{ color: '#a855f7' }}>{m.lastSleep.toFixed(1)}u</span>
          </>}
        </div>

        {/* Tips */}
        <div className="space-y-1.5">
          {advice.tips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2">
              <CheckCircle size={12} className="flex-shrink-0 mt-0.5" style={{ color: advice.color }} />
              <p className="text-xs" style={{ color: '#94a3b8' }}>{tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── DESKTOP layout ── */}
      <div className="hidden md:flex items-start gap-6">
        {/* Left: icon + level */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0" style={{ minWidth: '120px' }}>
          <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center"
            style={{ background: `${advice.color}25`, border: `1px solid ${advice.color}55` }}
          >
            <LevelIcon level={advice.level} color={advice.color} />
          </div>
          <div
            className="px-3 py-1 rounded-full text-xs font-bold tracking-widest"
            style={{ background: `${advice.color}20`, color: advice.color }}
          >
            {advice.label}
          </div>
          <div className="text-3xl font-black" style={{ color: advice.color }}>
            {advice.score}
            <span className="text-lg font-normal" style={{ color: '#374151' }}>/100</span>
          </div>
        </div>

        {/* Middle */}
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold mb-2" style={{ color: '#f1f5f9' }}>
            Training advies voor vandaag
          </h3>
          <p className="text-sm mb-4" style={{ color: '#94a3b8', lineHeight: '1.6' }}>
            {advice.explanation}
          </p>
          <div
            className="px-5 py-4 rounded-lg mb-4"
            style={{ background: `${advice.color}12`, border: `1px solid ${advice.color}25` }}
          >
            <p className="text-xs font-semibold" style={{ color: advice.color }}>Aanbevolen workout</p>
            <p className="text-sm font-medium mt-0.5" style={{ color: '#f1f5f9' }}>{advice.suggestion}</p>
            <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{advice.duration} &bull; {advice.zone}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ScoreBar label="HRV score" value={m.hrvScore} max={40} color="#10b981" />
            <ScoreBar label="RHR score" value={m.rhrScore} max={30} color="#6366f1" />
            <ScoreBar label="Slaap score" value={m.sleepScore} max={20} color="#a855f7" />
            <ScoreBar label="Belasting score" value={m.loadScore} max={10} color="#f97316" />
          </div>
        </div>

        {/* Right */}
        <div className="flex-shrink-0" style={{ minWidth: '180px' }}>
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
