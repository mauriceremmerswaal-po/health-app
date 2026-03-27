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
import MobileVitalsBar from '../components/MobileVitalsBar';
import PersonalRecords from '../components/PersonalRecords';
import TrainingCalendar from '../components/TrainingCalendar';
import WeightChart from '../components/WeightChart';
import RouteMap from '../components/RouteMap';
import WeeklySummary from '../components/WeeklySummary';

function formatDate() {
  return new Intl.DateTimeFormat('nl-NL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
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

  // HRV alert calculation
  const todayHRV = data.hrv[data.hrv.length - 1]?.value;
  const avg7 = data.hrv.length >= 8
    ? data.hrv.slice(-8, -1).reduce((s, e) => s + e.value, 0) / 7
    : null;
  const showHRVAlert = todayHRV && avg7 && todayHRV < avg7 * 0.9;
  const hrvDropPct = showHRVAlert
    ? Math.round((1 - todayHRV / avg7) * 100)
    : 0;

  return (
    <div className="flex flex-col min-h-screen" style={{ background: '#0a0b0f' }}>
      {/* TOP HEADER */}
      <header
        className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b sticky top-0 z-50"
        style={{ background: '#0e1018', borderColor: '#1e2130' }}
      >
        <div>
          <h1 className="text-base md:text-lg font-bold" style={{ color: '#f1f5f9' }}>
            Maurice's Health Hub
          </h1>
          <p className="text-xs" style={{ color: '#64748b' }}>Dashboard</p>
        </div>
        <div className="hidden sm:block text-center">
          <p className="text-sm font-medium capitalize" style={{ color: '#f1f5f9' }}>
            {formatDate()}
          </p>
          <p className="text-xs" style={{ color: '#64748b' }}>Vandaag</p>
        </div>
        <ImportButton />
      </header>

      {/* HRV ALERT BANNER */}
      {showHRVAlert && (
        <div
          className="flex items-center gap-3 px-4 md:px-6 py-3 border-b"
          style={{ background: '#1a0505', borderColor: '#7f1d1d' }}
        >
          <span className="text-base flex-shrink-0">⚠️</span>
          <p className="text-sm" style={{ color: '#fca5a5' }}>
            <span className="font-semibold">HRV vandaag ({Math.round(todayHRV)}ms)</span>
            {' '}ligt{' '}
            <span className="font-semibold">{hrvDropPct}%</span>
            {' '}onder je 7-daags gemiddelde ({Math.round(avg7)}ms) — overweeg een rustdag.
          </p>
        </div>
      )}

      {/* MOBILE VITALS BAR — only on small screens */}
      <div className="block md:hidden">
        <MobileVitalsBar />
      </div>

      {/* BODY: sidebar + main */}
      <div className="flex flex-1">
        {/* SIDEBAR — hidden on mobile */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 md:space-y-8" style={{ minWidth: 0 }}>
          {/* Training Advice */}
          <TrainingAdvice />

          {/* Weekly Summary */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
              Week Samenvatting
            </h2>
            <WeeklySummary />
          </section>

          {/* Personal Records */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
              Persoonlijke Records
            </h2>
            <PersonalRecords />
          </section>

          {/* Training Calendar */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
              Trainingskalender
            </h2>
            <TrainingCalendar />
          </section>

          {/* Recent Workouts */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
              Recente Workouts
            </h2>
            <WorkoutList />
          </section>

          {/* Performance Charts */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
              Prestatiecharts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <HRVChart />
              <TrainingLoadChart />
              <RunningChart />
              <RHRChart />
              {data.weight && data.weight.length > 1 && <WeightChart />}
            </div>
          </section>

          {/* Route Map */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
              Hardloooproutes
            </h2>
            <RouteMap />
          </section>

          {/* Health Metrics Grid */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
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
