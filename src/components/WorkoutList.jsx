import { useHealth } from '../context/HealthContext';
import { Timer, MapPin, Heart, Flame, Dumbbell, Waves, Bike, PersonStanding } from 'lucide-react';

const SPORT_CONFIG = {
  'Buiten Rennen': { label: 'Buiten Rennen', color: '#f97316', bg: '#431407', icon: PersonStanding },
  'Binnen Rennen': { label: 'Binnen Rennen', color: '#fb923c', bg: '#431407', icon: PersonStanding },
  'Traditionele Krachttraining': { label: 'Krachttraining', color: '#a855f7', bg: '#2e1065', icon: Dumbbell },
  'Zwembad Zwemmen': { label: 'Zwemmen', color: '#06b6d4', bg: '#0c1a25', icon: Waves },
  'Binnen Fietsen': { label: 'Indoor Fietsen', color: '#3b82f6', bg: '#1e2a4a', icon: Bike },
  'Elliptische Trainer': { label: 'Ellips', color: '#10b981', bg: '#052e16', icon: Activity },
  'Traplopen': { label: 'Traplopen', color: '#eab308', bg: '#2a1f02', icon: Activity },
  'Overige': { label: 'Overig', color: '#64748b', bg: '#1a1d26', icon: Activity },
};

function Activity({ size = 16, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={style}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(d);
}

function formatDuration(min) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h > 0) return `${h}u ${m}m`;
  return `${m} min`;
}

function pace(distance, durationMin) {
  if (!distance || !durationMin || distance === 0) return null;
  const minPerKm = durationMin / distance;
  const m = Math.floor(minPerKm);
  const s = Math.round((minPerKm - m) * 60);
  return `${m}:${s.toString().padStart(2, '0')}/km`;
}

export default function WorkoutList() {
  const { data } = useHealth();
  const recent = data.workouts.filter((w) => w.duration >= 5).slice(0, 10);

  if (recent.length === 0) {
    return (
      <p className="text-sm" style={{ color: '#64748b' }}>Geen workouts gevonden</p>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
      {recent.map((w, i) => {
        const cfg = SPORT_CONFIG[w.name] || SPORT_CONFIG['Overige'];
        const Icon = cfg.icon;
        const paceStr = (w.name.includes('Rennen')) ? pace(w.distance, w.duration) : null;

        return (
          <div
            key={i}
            className="flex-shrink-0 rounded-xl border card-hover"
            style={{
              background: '#12151e',
              borderColor: '#1e2130',
              width: '195px',
              borderLeftWidth: '3px',
              borderLeftColor: cfg.color,
              padding: '18px 18px 18px 20px',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: cfg.bg }}
              >
                <Icon size={16} style={{ color: cfg.color }} />
              </div>
              <span className="text-xs" style={{ color: '#374151' }}>{formatDate(w.date)}</span>
            </div>

            {/* Name */}
            <p className="text-sm font-semibold mb-4 leading-tight" style={{ color: '#f1f5f9' }}>
              {cfg.label}
            </p>

            {/* Stats */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <Timer size={11} style={{ color: '#64748b' }} />
                <span className="text-xs" style={{ color: '#94a3b8' }}>{formatDuration(w.duration)}</span>
              </div>

              {w.distance && (
                <div className="flex items-center gap-1.5">
                  <MapPin size={11} style={{ color: '#64748b' }} />
                  <span className="text-xs" style={{ color: '#94a3b8' }}>
                    {w.distance} {w.distUnit || 'km'}
                    {paceStr && <span style={{ color: '#64748b' }}> · {paceStr}</span>}
                  </span>
                </div>
              )}

              {w.avgHR && (
                <div className="flex items-center gap-1.5">
                  <Heart size={11} style={{ color: '#64748b' }} />
                  <span className="text-xs" style={{ color: '#94a3b8' }}>
                    {w.avgHR}
                    {w.maxHR && <span style={{ color: '#374151' }}>/{w.maxHR}</span>} bpm
                  </span>
                </div>
              )}

              {w.kcal && (
                <div className="flex items-center gap-1.5">
                  <Flame size={11} style={{ color: '#64748b' }} />
                  <span className="text-xs" style={{ color: '#94a3b8' }}>{w.kcal} kcal</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
