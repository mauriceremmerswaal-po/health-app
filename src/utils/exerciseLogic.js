/**
 * Exercise advice logic based on real HRV / RHR / Sleep / Load data
 */

export const ADVICE_LEVELS = {
  REST: 'rust',
  LIGHT: 'licht',
  MODERATE: 'matig',
  HARD: 'intensief',
};

/**
 * Compute training advice score (0-100) from parsed health data
 * @param {object} param0  { hrv, rhr, sleep, workouts }
 */
export function computeAdvice({ hrv = [], rhr = [], sleep = [], workouts = [] }) {
  // Latest values
  const todayHRV = hrv.length > 0 ? hrv[hrv.length - 1].value : null;
  const avg7HRV =
    hrv.length >= 7
      ? hrv.slice(-7).reduce((s, e) => s + e.value, 0) / 7
      : hrv.length > 0
      ? hrv.reduce((s, e) => s + e.value, 0) / hrv.length
      : null;

  const todayRHR = rhr.length > 0 ? rhr[rhr.length - 1].value : null;
  const avg7RHR =
    rhr.length >= 7
      ? rhr.slice(-7).reduce((s, e) => s + e.value, 0) / 7
      : rhr.length > 0
      ? rhr.reduce((s, e) => s + e.value, 0) / rhr.length
      : null;

  const lastSleep = sleep.length > 0 ? sleep[sleep.length - 1].value : null;

  // Hard sessions in last 72h (running + strength = "hard")
  const now = new Date('2026-03-27');
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - 3);
  const hardNames = ['Buiten Rennen', 'Binnen Rennen', 'Traditionele Krachttraining'];
  const recentHard = workouts.filter((w) => {
    const d = new Date(w.date);
    return d >= cutoff && d <= now && hardNames.includes(w.name);
  }).length;

  // Score components
  let hrvScore = 40;
  if (todayHRV !== null && avg7HRV !== null && avg7HRV > 0) {
    hrvScore = Math.min(40, (todayHRV / avg7HRV) * 40);
  }

  let rhrScore = 30;
  if (todayRHR !== null && avg7RHR !== null && todayRHR > 0) {
    rhrScore = Math.min(30, (avg7RHR / todayRHR) * 30);
  }

  let sleepScore = 20;
  if (lastSleep !== null) {
    sleepScore = Math.min(20, (lastSleep / 8) * 20);
  }

  const loadScore = Math.max(0, 10 - recentHard * 4);

  const total = Math.round(hrvScore + rhrScore + sleepScore + loadScore);

  let level;
  if (total < 40) level = ADVICE_LEVELS.REST;
  else if (total < 60) level = ADVICE_LEVELS.LIGHT;
  else if (total < 75) level = ADVICE_LEVELS.MODERATE;
  else level = ADVICE_LEVELS.HARD;

  return buildAdvice(level, {
    score: total,
    todayHRV,
    avg7HRV,
    todayRHR,
    avg7RHR,
    lastSleep,
    recentHard,
    hrvScore: Math.round(hrvScore),
    rhrScore: Math.round(rhrScore),
    sleepScore: Math.round(sleepScore),
    loadScore,
  });
}

function buildExplanation(level, m) {
  const { todayHRV, avg7HRV, todayRHR, lastSleep, recentHard } = m;
  const hrvStr = todayHRV ? `HRV ${todayHRV.toFixed(0)} ms` : '';
  const avgHrvStr = avg7HRV ? `(gem. ${avg7HRV.toFixed(0)})` : '';
  const rhrStr = todayRHR ? `RHR ${todayRHR} bpm` : '';
  const sleepStr = lastSleep ? `${lastSleep.toFixed(1)} uur slaap` : '';

  if (level === ADVICE_LEVELS.REST) {
    return `Je lichaam vraagt om rust. ${hrvStr} ${avgHrvStr}${rhrStr ? `, ${rhrStr}` : ''}${sleepStr ? ` en ${sleepStr}` : ''} wijzen op verminderd herstel.${recentHard > 1 ? ` Bovendien had je ${recentHard} zware sessies de afgelopen 72 uur.` : ''}`;
  }
  if (level === ADVICE_LEVELS.LIGHT) {
    return `Herstel is matig. ${hrvStr} ${avgHrvStr}${rhrStr ? `, ${rhrStr}` : ''}${sleepStr ? ` — ${sleepStr}` : ''}. Lichte activiteit stimuleert het herstel zonder extra stress.`;
  }
  if (level === ADVICE_LEVELS.MODERATE) {
    return `Goed herstel vandaag. ${hrvStr} ${avgHrvStr}${rhrStr ? `, ${rhrStr}` : ''}${sleepStr ? ` en ${sleepStr}` : ''} — je lichaam is klaar voor een solide training.`;
  }
  return `Uitstekend herstel! ${hrvStr} ${avgHrvStr}${rhrStr ? `, ${rhrStr}` : ''}${sleepStr ? ` en ${sleepStr}` : ''} — optimaal moment voor een intensieve sessie.`;
}

function buildAdvice(level, metrics) {
  const adviceMap = {
    [ADVICE_LEVELS.REST]: {
      label: 'RUST',
      color: '#ef4444',
      bgGradient: 'from-red-950/40 to-red-900/10',
      borderColor: 'border-red-900/50',
      duration: '0–20 min',
      zone: 'Zone 1 (<50% HRmax)',
      suggestion: 'Wandeling of lichte stretching',
      tips: [
        'Drink minimaal 2–3 liter water',
        'Ga vroeg naar bed, richt op 8+ uur',
        'Eet voedingsrijke maaltijden met eiwitten',
      ],
    },
    [ADVICE_LEVELS.LIGHT]: {
      label: 'LICHT',
      color: '#eab308',
      bgGradient: 'from-yellow-950/40 to-yellow-900/10',
      borderColor: 'border-yellow-900/50',
      duration: '30–45 min',
      zone: 'Zone 1–2 (50–65% HRmax)',
      suggestion: 'Rustig fietsen, yoga of zwemmen',
      tips: [
        'Houd hartslag onder 130 bpm',
        'Focus op mobiliteit en techniek',
        'Plan morgen een lichtere dag als je zwaar traint',
      ],
    },
    [ADVICE_LEVELS.MODERATE]: {
      label: 'MATIG',
      color: '#10b981',
      bgGradient: 'from-emerald-950/40 to-emerald-900/10',
      borderColor: 'border-emerald-900/50',
      duration: '45–60 min',
      zone: 'Zone 2–3 (65–80% HRmax)',
      suggestion: 'Duurloop, krachttraining of fietsen',
      tips: [
        'Warm goed op (10–15 min)',
        'Luister naar je lichaam tijdens de sessie',
        'Cool-down en stretching zijn essentieel',
      ],
    },
    [ADVICE_LEVELS.HARD]: {
      label: 'INTENSIEF',
      color: '#6366f1',
      bgGradient: 'from-indigo-950/40 to-indigo-900/10',
      borderColor: 'border-indigo-900/50',
      duration: '60–90 min',
      zone: 'Zone 3–5 (75–95% HRmax)',
      suggestion: 'Intervaltraining, tempoloop of zware kracht',
      tips: [
        'Eet voldoende koolhydraten voor de training',
        'Push jezelf maar blijf gecontroleerd',
        'Plan morgen een hersteldag',
      ],
    },
  };

  const a = adviceMap[level];
  return {
    ...a,
    level,
    score: metrics.score,
    explanation: buildExplanation(level, metrics),
    metrics,
  };
}
