import { useHealth } from '../context/HealthContext'
import Header from '../components/Header'
import CircularProgress from '../components/CircularProgress'
import MetricCard from '../components/MetricCard'
import StressCard from '../components/StressCard'
import CardioChart from '../components/CardioChart'
import Timeline from '../components/Timeline'
import { formatSleepHours } from '../utils/parseHealthData'

function SectionTitle({ children }) {
  return (
    <h2 className="text-base font-bold text-gray-700 px-4 mb-2">{children}</h2>
  )
}

function CoachingBox({ recovery, load, sleep }) {
  let message = ''
  let color = '#3b82f6'
  let bg = '#eff6ff'
  let emoji = '💡'

  if (recovery < 50) {
    message = 'Je herstel is laag. Neem vandaag rust en zorg voor voldoende slaap en hydratatie.'
    color = '#ef4444'
    bg = '#fef2f2'
    emoji = '⚠️'
  } else if (recovery < 70) {
    message = 'Je herstel is matig. Lichte activiteit is oké, maar forceer geen zware training vandaag.'
    color = '#f97316'
    bg = '#fff7ed'
    emoji = '🔄'
  } else if (recovery >= 85) {
    message = 'Uitstekend herstel! Je lichaam is klaar voor een intensieve training. Benut deze dag!'
    color = '#10b981'
    bg = '#f0fdf4'
    emoji = '🚀'
  } else {
    message = 'Goed herstel. Een reguliere matige training past prima in dit schema.'
    color = '#3b82f6'
    bg = '#eff6ff'
    emoji = '✅'
  }

  if (sleep < 70) {
    message = 'Je hebt weinig geslapen. Prioriteit: rust. Geen intensieve training vandaag.'
    color = '#7c3aed'
    bg = '#faf5ff'
    emoji = '😴'
  }

  return (
    <div
      className="mx-4 rounded-2xl p-3.5 flex items-start gap-2.5 shadow-sm border"
      style={{ backgroundColor: bg, borderColor: color + '30' }}
    >
      <span className="text-xl shrink-0">{emoji}</span>
      <div>
        <p className="text-xs font-bold mb-0.5" style={{ color }}>Coach advies</p>
        <p className="text-xs text-gray-600 leading-relaxed">{message}</p>
      </div>
    </div>
  )
}

export default function Home() {
  const { metrics } = useHealth()
  const {
    hrv, rhr, spo2, temperature, sleepHours, respiratoryRate,
    load, recovery, sleepScore, stress,
  } = metrics

  // Determine metric statuses
  const getSpO2Status = (val) => val >= 96 ? { status: 'Normaal', color: 'green' } : val >= 94 ? { status: 'Lager', color: 'orange' } : { status: 'Laag', color: 'red' }
  const getHRVStatus = (val) => val >= 40 ? { status: 'Normaal', color: 'green' } : val >= 25 ? { status: 'Lager', color: 'orange' } : { status: 'Laag', color: 'red' }
  const getRHRStatus = (val) => val <= 60 ? { status: 'Normaal', color: 'green' } : val <= 75 ? { status: 'Lager', color: 'orange' } : { status: 'Hoog', color: 'red' }
  const getTempStatus = (val) => val >= 36.1 && val <= 37.2 ? { status: 'Normaal', color: 'green' } : val >= 35.5 ? { status: 'Lager', color: 'orange' } : { status: 'Afwijkend', color: 'red' }
  const getRRStatus = (val) => val >= 12 && val <= 20 ? { status: 'Normaal', color: 'green' } : { status: 'Afwijkend', color: 'orange' }
  const getSleepStatus = (hours) => hours >= 7 ? { status: 'Normaal', color: 'green' } : hours >= 6 ? { status: 'Lager', color: 'orange' } : { status: 'Laag', color: 'red' }

  const spO2St = getSpO2Status(spo2)
  const hrvSt = getHRVStatus(hrv)
  const rhrSt = getRHRStatus(rhr)
  const tempSt = getTempStatus(temperature)
  const rrSt = getRRStatus(respiratoryRate)
  const sleepSt = getSleepStatus(sleepHours)

  const colorMap = { green: '#10b981', orange: '#f97316', red: '#ef4444', blue: '#3b82f6' }

  const sleepFormatted = formatSleepHours(sleepHours)
  const sleepHoursNum = Math.floor(sleepHours)
  const sleepMinutes = Math.round((sleepHours - sleepHoursNum) * 60)

  return (
    <div>
      <Header />

      {/* Scroll content */}
      <div className="overflow-y-auto">
        {/* Rings section */}
        <div className="mt-5 px-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex justify-around items-start">
              <CircularProgress
                value={load}
                size={96}
                strokeWidth={9}
                color="#f97316"
                label="Belasting"
                sublabel={`${load}%`}
              />
              <CircularProgress
                value={recovery}
                size={96}
                strokeWidth={9}
                color="#10b981"
                label="Herstel"
                sublabel={`${recovery}%`}
              />
              <CircularProgress
                value={sleepScore}
                size={96}
                strokeWidth={9}
                color="#8b5cf6"
                label="Slaap"
                sublabel={sleepFormatted}
              />
            </div>
          </div>
        </div>

        {/* Coaching advice */}
        <div className="mt-4">
          <CoachingBox recovery={recovery} load={load} sleep={sleepScore} />
        </div>

        {/* Stress & Energie section */}
        <div className="mt-5">
          <SectionTitle>Stress en energie</SectionTitle>
          <div className="px-4">
            <StressCard />
          </div>
        </div>

        {/* Gezondheidsmonitor section */}
        <div className="mt-5">
          <SectionTitle>Gezondheidsmonitor</SectionTitle>
          <div className="px-4 grid grid-cols-2 gap-2.5">
            <MetricCard
              icon="wind"
              label="RR"
              value={respiratoryRate}
              unit="rpm"
              status={rrSt.status}
              statusColor={rrSt.color}
              barValue={(respiratoryRate / 25) * 100}
              barColor={colorMap[rrSt.color]}
            />
            <MetricCard
              icon="heart"
              label="RHR"
              value={rhr}
              unit="bpm"
              status={rhrSt.status}
              statusColor={rhrSt.color}
              barValue={(rhr / 100) * 100}
              barColor={colorMap[rhrSt.color]}
            />
            <MetricCard
              icon="activity"
              label="HRV"
              value={hrv}
              unit="ms"
              status={hrvSt.status}
              statusColor={hrvSt.color}
              barValue={(hrv / 80) * 100}
              barColor={colorMap[hrvSt.color]}
            />
            <MetricCard
              icon="droplets"
              label="SpO2"
              value={spo2}
              unit="%"
              status={spO2St.status}
              statusColor={spO2St.color}
              barValue={spo2 - 85}
              barColor={colorMap[spO2St.color]}
            />
            <MetricCard
              icon="thermometer"
              label="Temp"
              value={temperature}
              unit="°C"
              status={tempSt.status}
              statusColor={tempSt.color}
              barValue={((temperature - 35) / 3) * 100}
              barColor={colorMap[tempSt.color]}
            />
            <MetricCard
              icon="moon"
              label="Slaap"
              value={`${sleepHoursNum}u ${sleepMinutes}m`}
              unit=""
              status={sleepSt.status}
              statusColor={sleepSt.color}
              barValue={(sleepHours / 9) * 100}
              barColor={colorMap[sleepSt.color]}
            />
          </div>
        </div>

        {/* Cardiobelasting section */}
        <div className="mt-5">
          <SectionTitle>Cardiobelasting</SectionTitle>
          <div className="px-4">
            <CardioChart />
          </div>
        </div>

        {/* Tijdlijn section */}
        <div className="mt-5 mb-6">
          <SectionTitle>Tijdlijn</SectionTitle>
          <div className="px-4">
            <Timeline />
          </div>
        </div>
      </div>
    </div>
  )
}
