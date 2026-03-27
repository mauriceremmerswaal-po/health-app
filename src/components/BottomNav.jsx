import { Home, Dumbbell, FlaskConical } from 'lucide-react'

const tabs = [
  { id: 'home', label: 'Thuis', icon: Home },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell },
  { id: 'biology', label: 'Biologie', icon: FlaskConical },
]

export default function BottomNav({ activePage, onNavigate }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 flex justify-center z-50">
      <div className="w-full max-w-[430px] bg-white border-t border-gray-100 shadow-lg">
        <div className="flex">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activePage === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => onNavigate(tab.id)}
                className="flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors"
                style={{ color: isActive ? '#3b82f6' : '#9ca3af' }}
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  style={{ color: isActive ? '#3b82f6' : '#9ca3af' }}
                />
                <span
                  className="text-[10px] font-semibold"
                  style={{ color: isActive ? '#3b82f6' : '#9ca3af' }}
                >
                  {tab.label}
                </span>
                {isActive && (
                  <span className="w-1 h-1 bg-blue-500 rounded-full" />
                )}
              </button>
            )
          })}
        </div>
        {/* Safe area spacer for iOS */}
        <div className="h-safe-area-inset-bottom" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
      </div>
    </nav>
  )
}
