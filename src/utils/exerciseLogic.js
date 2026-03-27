/**
 * Exercise advice logic based on health metrics
 */

export const ADVICE_LEVELS = {
  REST: 'rust',
  LIGHT: 'licht',
  MODERATE: 'matig',
  HARD: 'intensief',
}

export function getExerciseAdvice({ recovery, sleep, hrv, stress, load }) {
  const recoveryPct = recovery ?? 61
  const sleepPct = sleep ?? 92
  const hrvVal = hrv ?? 48.6
  const stressAvg = stress ?? 55
  const loadPct = load ?? 67

  // Determine level
  let level
  let score = recoveryPct

  // Adjust score based on other factors
  if (sleepPct < 70) score -= 15
  else if (sleepPct > 85) score += 5

  if (hrvVal < 30) score -= 20
  else if (hrvVal > 60) score += 10

  if (stressAvg > 70) score -= 15
  else if (stressAvg < 30) score += 5

  if (loadPct > 80) score -= 10

  score = Math.max(0, Math.min(100, score))

  if (score < 45) {
    level = ADVICE_LEVELS.REST
  } else if (score < 65) {
    level = ADVICE_LEVELS.LIGHT
  } else if (score < 80) {
    level = ADVICE_LEVELS.MODERATE
  } else {
    level = ADVICE_LEVELS.HARD
  }

  return buildAdvice(level, { recoveryPct, sleepPct, hrvVal, stressAvg, loadPct, score })
}

function buildAdvice(level, metrics) {
  const adviceMap = {
    [ADVICE_LEVELS.REST]: {
      title: 'Rustdag aanbevolen',
      emoji: '😴',
      color: '#ef4444',
      bgColor: '#fef2f2',
      borderColor: '#fecaca',
      duration: '0 min',
      intensity: 'Geen training',
      activities: ['Wandelen (15-20 min)', 'Lichte stretching', 'Meditatie / ademhaling', 'Vroeg naar bed gaan'],
      explanation:
        'Je herstelwaarden zijn laag. Je lichaam heeft rust nodig om te herstellen en sterker te worden. Forceer geen training vandaag.',
      tips: [
        'Drink voldoende water (2-3 liter)',
        'Eet voedingsrijke maaltijden',
        'Probeer 8+ uur te slapen',
        'Vermijd alcohol en cafeïne in de avond',
      ],
    },
    [ADVICE_LEVELS.LIGHT]: {
      title: 'Lichte activiteit',
      emoji: '🚶',
      color: '#f97316',
      bgColor: '#fff7ed',
      borderColor: '#fed7aa',
      duration: '30-45 min',
      intensity: 'Zone 1-2 (50-65% HRmax)',
      activities: ['Wandelen of licht fietsen', 'Yoga of Pilates', 'Zwemmen (rustig tempo)', 'Mobiliteitswerk'],
      explanation:
        'Je herstel is matig. Lichte beweging is goed voor de doorbloeding en actief herstel, maar houd de intensiteit laag.',
      tips: [
        'Houd je hartslag onder 130 bpm',
        'Stop als je je vermoeid voelt',
        'Focus op techniek en mobiliteit',
        'Neem extra rustpauzes',
      ],
    },
    [ADVICE_LEVELS.MODERATE]: {
      title: 'Matige training',
      emoji: '🏃',
      color: '#3b82f6',
      bgColor: '#eff6ff',
      borderColor: '#bfdbfe',
      duration: '45-60 min',
      intensity: 'Zone 2-3 (65-80% HRmax)',
      activities: ['Duurloop of fietsen', 'Krachttraining (normaal volume)', 'Groepslessen (spinning, crossfit-licht)', 'Intervallen (kort)'],
      explanation:
        'Je herstel is goed. Een reguliere matige training is prima. Je kunt iets pushen maar ga niet over je limiet.',
      tips: [
        'Warm goed op (10-15 min)',
        'Luister naar je lichaam',
        'Zorg voor goede voeding rondom de training',
        'Cool-down en stretching zijn belangrijk',
      ],
    },
    [ADVICE_LEVELS.HARD]: {
      title: 'Intensieve training',
      emoji: '💪',
      color: '#10b981',
      bgColor: '#f0fdf4',
      borderColor: '#bbf7d0',
      duration: '60-90 min',
      intensity: 'Zone 3-5 (75-95% HRmax)',
      activities: ['Intervaltraining (HIIT)', 'Zware krachttraining', 'Wedstrijd of tempo-run', 'Cross-training intensief'],
      explanation:
        'Je herstel is uitstekend! Dit is een prima moment voor een intensieve training. Benut deze dag optimaal.',
      tips: [
        'Push jezelf maar blijf gecontroleerd',
        'Eet goed voor de training (koolhydraten)',
        'Zorg voor goede hydratatie',
        'Plan morgen een lichtere dag',
      ],
    },
  }

  const advice = adviceMap[level]
  return {
    ...advice,
    level,
    score: metrics.score,
    metrics,
  }
}

export function getWeeklyPlan(currentAdvice) {
  const plans = {
    [ADVICE_LEVELS.REST]: [
      { day: 'Ma', label: 'Rust', color: '#ef4444', active: false },
      { day: 'Di', label: 'Licht', color: '#f97316', active: false },
      { day: 'Wo', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Do', label: 'Rust', color: '#ef4444', active: false },
      { day: 'Vr', label: 'Licht', color: '#f97316', active: false },
      { day: 'Za', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Zo', label: 'Rust', color: '#ef4444', active: false },
    ],
    [ADVICE_LEVELS.LIGHT]: [
      { day: 'Ma', label: 'Licht', color: '#f97316', active: false },
      { day: 'Di', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Wo', label: 'Rust', color: '#ef4444', active: false },
      { day: 'Do', label: 'Licht', color: '#f97316', active: false },
      { day: 'Vr', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Za', label: 'Intensief', color: '#10b981', active: false },
      { day: 'Zo', label: 'Rust', color: '#ef4444', active: false },
    ],
    [ADVICE_LEVELS.MODERATE]: [
      { day: 'Ma', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Di', label: 'Licht', color: '#f97316', active: false },
      { day: 'Wo', label: 'Intensief', color: '#10b981', active: false },
      { day: 'Do', label: 'Rust', color: '#ef4444', active: false },
      { day: 'Vr', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Za', label: 'Intensief', color: '#10b981', active: false },
      { day: 'Zo', label: 'Rust', color: '#ef4444', active: false },
    ],
    [ADVICE_LEVELS.HARD]: [
      { day: 'Ma', label: 'Intensief', color: '#10b981', active: false },
      { day: 'Di', label: 'Licht', color: '#f97316', active: false },
      { day: 'Wo', label: 'Intensief', color: '#10b981', active: false },
      { day: 'Do', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Vr', label: 'Intensief', color: '#10b981', active: false },
      { day: 'Za', label: 'Matig', color: '#3b82f6', active: false },
      { day: 'Zo', label: 'Rust', color: '#ef4444', active: false },
    ],
  }

  // Mark today (Friday index = 4 in 0-based week starting Monday)
  const todayIndex = new Date().getDay()
  // Convert Sunday=0 to index where Monday=0
  const adjustedIndex = todayIndex === 0 ? 6 : todayIndex - 1

  const plan = plans[currentAdvice.level] || plans[ADVICE_LEVELS.MODERATE]
  return plan.map((item, i) => ({ ...item, active: i === adjustedIndex }))
}
