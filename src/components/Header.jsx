import { Cloud, CloudRain, Sun, CloudSun, Bell } from 'lucide-react'
import { useHealth } from '../context/HealthContext'

const WEATHER_ICONS = {
  cloud: Cloud,
  rain: CloudRain,
  sun: Sun,
  cloudsun: CloudSun,
}

function formatDate() {
  const now = new Date()
  const days = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag']
  const months = [
    'januari', 'februari', 'maart', 'april', 'mei', 'juni',
    'juli', 'augustus', 'september', 'oktober', 'november', 'december',
  ]
  return `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`
}

export default function Header() {
  const { metrics } = useHealth()
  const { activity, weather } = metrics

  const WeatherIcon = WEATHER_ICONS[weather?.icon] || Cloud

  return (
    <div className="px-4 pt-10 pb-4 bg-white shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-widest mb-0.5">
            Vandaag
          </p>
          <h1 className="text-xl font-bold text-gray-800">{formatDate()}</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              {activity}
            </span>
          </div>
        </div>

        {/* Right side: notification + weather */}
        <div className="flex flex-col items-end gap-2">
          <button className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center relative">
            <Bell size={16} className="text-gray-500" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          {weather && (
            <div className="flex items-center gap-1.5 bg-blue-50 rounded-xl px-2.5 py-1.5">
              <WeatherIcon size={14} className="text-blue-400" />
              <span className="text-sm font-bold text-blue-600">{weather.temp}°</span>
              <span className="text-[10px] text-blue-400">{weather.condition}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
