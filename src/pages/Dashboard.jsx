import { useHealth } from '../context/HealthContext';
import Sidebar from '../components/Sidebar';
import ImportButton from '../components/ImportButton';
import TrainingAdvice from '../components/TrainingAdvice';
import WorkoutList from '../components/WorkoutList';
import HRVChart from '../components/HRVChart';
import TrainingLoadChart from '../components/TrainingLoadChart';
import RunningChart from '../components/RunningChart';
import RHRChart from '../components/RHRChart';
import MetricsGrid from '../components/MetricsGrid';
import RunningAnalysis from '../components/RunningAnalysis';
import StrengthSection from '../components/StrengthSection';
import SwimmingSection from '../components/SwimmingSection';

function formatDate() {
  return new Intl.DateTimeFormat('nl-NL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date('2026-03-27'));
}

export default function Dashboard() {
  const { data } = useHealth();

  if (data.loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: '#0a0b0f' }}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p style={{ color: '#64748b' }} className="text-sm">Gezondheidsdata laden…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen" style={{ background: '#0a0b0f', minWidth: '1024px' }}>
      {/* TOP HEADER */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b sticky top-0 z-50"
        style={{ background: '#0e1018', borderColor: '#1e2130' }}
      >
        <div>
          <h1 className="text-lg font-bold" style={{ color: '#f1f5f9' }}>
            Maurice's Health Hub
          </h1>
          <p className="text-xs" style={{ color: '#64748b' }}>Dashboard</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-medium capitalize" style={{ color: '#f1f5f9' }}>
            {formatDate()}
          </p>
          <p className="text-xs" style={{ color: '#64748b' }}>Vandaag</p>
        </div>
        <ImportButton />
      </header>

      {/* BODY: sidebar + main */}
      <div className="flex flex-1">
        {/* SIDEBAR */}
        <Sidebar />

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6" style={{ minWidth: 0 }}>
          {/* Training Advice */}
          <TrainingAdvice />

          {/* Recent Workouts */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
              Recente Workouts
            </h2>
            <WorkoutList />
          </section>

          {/* Performance Charts */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
              Prestatiecharts
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <HRVChart />
              <TrainingLoadChart />
              <RunningChart />
              <RHRChart />
            </div>
          </section>

          {/* Health Metrics Grid */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
              Gezondheidsmetrieken
            </h2>
            <MetricsGrid />
          </section>

          {/* Sport Sections */}
          <RunningAnalysis />
          <StrengthSection />
          <SwimmingSection />

          {/* Footer spacer */}
          <div className="h-8" />
        </main>
      </div>
    </div>
  );
}
