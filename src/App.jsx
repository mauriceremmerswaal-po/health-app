import { HealthProvider } from './context/HealthContext';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <HealthProvider>
      <Dashboard />
    </HealthProvider>
  );
}
