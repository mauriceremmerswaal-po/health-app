# CLAUDE.md — Health App Project Memory
# Read this file at the start of every new session.

---

## Project Overview

A personal health dashboard web app for Maurice Remmers-Waal.
Built to mimic the design of Garmin Connect / similar health apps.
The UI is entirely in **Dutch**.
The user has **no coding experience** — do everything for them, ask as little as possible.

---

## User Preferences

- **No coding knowledge** — never ask the user to write code or understand technical details
- **Language:** Dutch UI in the app, conversation in Dutch or English (user writes in both)
- **Design reference:** Garmin Connect-style health dashboard (see original screenshots in project history)
- **GitHub username:** `mauriceremmerswaal-po`
- **GitHub repo:** https://github.com/mauriceremmerswaal-po/health-app
- **Working directory:** `/Users/mauricerem-werk/Documents/health-app`
- **Node location:** `/tmp/node-v20.18.0-darwin-arm64/bin` (add to PATH if npm not found)
- Ask for as few permissions as possible — be autonomous

---

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| React | 18.3.1 | UI framework |
| Vite | 6.0.3 | Build tool / dev server |
| Tailwind CSS | 4.0.0 | Styling (via @tailwindcss/vite plugin) |
| Recharts | 2.12.7 | Charts (cardio load line chart, HRV sparkline) |
| Lucide React | 0.441.0 | Icons throughout the app |

Start dev server: `npm run dev` → http://localhost:5173
Build for production: `npm run build`

---

## Folder Structure

```
health-app/
├── CLAUDE.md                            ← This file
├── index.html                           ← HTML entry point (Dutch lang)
├── package.json                         ← Dependencies and scripts
├── vite.config.js                       ← Vite + React + Tailwind plugins
├── .gitignore
├── src/
│   ├── main.jsx                         ← Mounts React app into #root
│   ├── App.jsx                          ← Root: HealthProvider + page routing via state
│   ├── index.css                        ← Tailwind imports, global styles, animations, scrollbar
│   ├── context/
│   │   └── HealthContext.jsx            ← ALL health state lives here (localStorage persistence)
│   ├── pages/
│   │   ├── Home.jsx                     ← Main dashboard (rings, stress, metrics, chart, timeline)
│   │   ├── Fitness.jsx                  ← Training readiness + daily exercise advice
│   │   └── Biology.jsx                  ← Import Apple Health JSON + metrics overview + history
│   ├── components/
│   │   ├── Header.jsx                   ← Top bar: date, activity status badge, weather
│   │   ├── BottomNav.jsx                ← Fixed bottom: Home / Fitness / Biologie tabs
│   │   ├── CircularProgress.jsx         ← SVG circular ring (used for Load, Recovery, Sleep)
│   │   ├── MetricCard.jsx               ← Single metric tile (icon, value, status, progress bar)
│   │   ├── StressCard.jsx               ← Semicircle stress gauge + energy bar
│   │   ├── CardioChart.jsx              ← Weekly cardio load line chart (Recharts)
│   │   ├── Timeline.jsx                 ← Event list (sleep sessions, activities, HRV)
│   │   ├── ExerciseAdvice.jsx           ← Advice card (REST / LIGHT / MODERATE / HARD)
│   │   └── ImportButton.jsx             ← Drag-drop or click file upload for Apple Health JSON
│   └── utils/
│       ├── exerciseLogic.js             ← Scoring logic → 4 training levels + weekly plan
│       └── parseHealthData.js           ← Apple Health JSON parser (many field name variants)
```

---

## Pages & Sections

### Home (`/` — default)
- **Header:** date "Vandaag, 27 maart", activity status (Actief), weather (9°C Zoetermeer)
- **3 Circular rings:** Belasting (Load) 67% orange, Herstel (Recovery) 61% green, Slaap (Sleep) 92% blue/purple
- **Coaching box:** Dynamic text based on recovery + sleep score
- **Stress en energie:** Semicircle gauge (current 58 / Mid), Hoogste/Laagste/Gemiddeld, energy bar 8%
- **Gezondheidsmonitor:** 2-column grid of 6 MetricCards:
  - RR 13.9 rpm (Normaal)
  - RHR 50.3 bpm (Normaal)
  - HRV 48.6 ms (Normaal)
  - SpO2 95.9% (Lager — orange)
  - Temp 35.6°C (Normaal)
  - Slaap 6u 51m (Normaal)
- **Cardiobelasting:** Line chart, value 13, status "Onttraining" (orange)
- **Tijdlijn:** Primaire slaap 26-03-2026 om 22:45

### Fitness
- Readiness bar (Recovery 50% + Sleep 30% + inverse Load 20%)
- Breakdown bars for each factor
- ExerciseAdvice component with daily recommendation

### Biology (Biologie)
- Import button for Apple Health JSON files
- Table of current metric values with color-coded status
- HRV sparkline trend chart (if raw data available)
- Recent workouts list
- Red reset button to restore defaults
- Timestamp of last import

---

## Design Choices

### Colors
- **Background:** Light gray `#f3f4f6` / `bg-gray-100`
- **Cards:** White with rounded corners (`rounded-2xl`) and soft shadow
- **Green (Normaal):** `text-green-500` / `#22c55e`
- **Orange (Lager/Onttraining):** `text-orange-500` / `#f97316`
- **Red (high stress/warning):** `text-red-500`
- **Load ring:** Orange gradient
- **Recovery ring:** Green gradient
- **Sleep ring:** Blue/purple (`#818cf8`)
- **Stress gauge:** Green → yellow → orange → red arc

### Typography
- System font stack (no custom font loaded)
- Bold large numbers for metric values
- Small gray labels below values
- Status badges are colored text (no background pill)

### Layout
- Mobile-first, max-width **430px**, centered
- Fixed bottom navigation bar (Home / Fitness / Biologie)
- Cards use padding `p-4`, gap `gap-3` between grid items
- Vertical progress bars on the right side of MetricCards

---

## State Management

All state is in `HealthContext.jsx`. Key values stored in localStorage under key `health_dashboard_data`:

```js
{
  hrv, restingHeartRate, spO2, temperature, sleepHours, sleepMinutes,
  respiratoryRate, steps, load, recovery, sleepScore,
  stress: { current, highest, lowest, average },
  energy, cardioLoad, cardioHistory[], timeline[], rawMetrics,
  lastImport (ISO timestamp), weather: { temp, city }
}
```

Default/mock values match the screenshots exactly.

---

## Apple Health JSON Import

Handled in `parseHealthData.js`. Supports this structure:

```json
{
  "data": {
    "workouts": [...],
    "metrics": [
      { "name": "hrv", "data": [{ "date": "...", "qty": 48.6 }] },
      { "name": "resting_heart_rate", "data": [...] },
      { "name": "oxygen_saturation", "data": [...] },
      { "name": "body_temperature", "data": [...] },
      { "name": "sleep_analysis", "data": [...] },
      { "name": "respiratory_rate", "data": [...] },
      { "name": "heart_rate", "data": [...] }
    ]
  }
}
```

Parser handles multiple field name variations (e.g. `hrv` or `heartratevariabilitysdnn`).
After import: metrics update in context, timestamp saved, workout history populated.

---

## Exercise Advice Logic (`exerciseLogic.js`)

Readiness score (0–100) based on:
- Recovery: 50% weight
- Sleep score: 30% weight
- HRV (normalized): 10% weight
- Inverse stress: 10% weight

| Score | Level | Dutch label |
|-------|-------|-------------|
| < 40 | REST | Rustdag |
| 40–60 | LIGHT | Lichte activiteit |
| 60–75 | MODERATE | Matige training |
| > 75 | HARD | Zware training |

---

## Git & Deployment

- **Remote:** https://github.com/mauriceremmerswaal-po/health-app
- **Branch:** main
- To push changes: `git add . && git commit -m "..." && git push`
- Not yet deployed to a hosting service (Vercel/Netlify recommended next step)

---

## Session Notes

- GitHub PAT tokens have been shared in chat history — user was reminded to revoke them
- `gh` CLI is NOT installed on this machine — use `curl` + GitHub API or `git` directly
- Node.js is at `/tmp/node-v20.18.0-darwin-arm64/bin` if not in PATH
