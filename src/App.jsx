import { useState } from 'react'
import { HealthProvider } from './context/HealthContext'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Fitness from './pages/Fitness'
import Biology from './pages/Biology'

function AppContent() {
  const [activePage, setActivePage] = useState('home')

  const pages = {
    home: <Home />,
    fitness: <Fitness />,
    biology: <Biology />,
  }

  return (
    <div className="app-container">
      {/* Page content */}
      <div className="min-h-screen overflow-y-auto">
        {pages[activePage]}
      </div>

      {/* Bottom navigation */}
      <BottomNav activePage={activePage} onNavigate={setActivePage} />
    </div>
  )
}

export default function App() {
  return (
    <HealthProvider>
      <AppContent />
    </HealthProvider>
  )
}
