import type { Progress } from './types'
import { site } from './site'

export type AchievementStats = {
  quizPlayed: number
  quizPerfect: number
  quizZero: number
  quizExpertesPlayed: number
  quizExpertesZero: number
  quizStreak: number
  bestQuizStreak: number
  duelsPlayed: number
  duelWins: number
  docsAdded: number
  photosScanned: number
}

export const emptyStats: AchievementStats = {
  quizPlayed: 0,
  quizPerfect: 0,
  quizZero: 0,
  quizExpertesPlayed: 0,
  quizExpertesZero: 0,
  quizStreak: 0,
  bestQuizStreak: 0,
  duelsPlayed: 0,
  duelWins: 0,
  docsAdded: 0,
  photosScanned: 0,
}

export type Achievement = {
  id: string
  name: string
  icon: string
  description: string
  goal: number
  metric: (progress: Progress, stats: AchievementStats, creator: boolean) => number
  rare?: boolean
}

const bestScore = (progress: Progress) => Math.max(0, ...Object.values(progress.bestScores))

export const achievements: Achievement[] = [
  {
    id: 'premier-pas', name: 'Premier pas', icon: '🌱', goal: 1,
    description: 'Terminer ton premier chapitre.',
    metric: (p) => p.doneChapters.length,
  },
  {
    id: 'curieux', name: 'Curieux', icon: '📚', goal: 5,
    description: 'Terminer 5 chapitres.',
    metric: (p) => p.doneChapters.length,
  },
  {
    id: 'bibliotheque', name: 'Biblio de fou', icon: '🎓', goal: 22,
    description: 'Terminer les 22 chapitres du site.',
    metric: (p) => p.doneChapters.length,
    rare: true,
  },
  {
    id: 'debouillard', name: 'Débrouillard', icon: '🧠', goal: 5,
    description: 'Valider 5 exercices corrigés.',
    metric: (p) => p.doneExercises.length,
  },
  {
    id: 'chronometre', name: 'Chronométré', icon: '⏱️', goal: 1,
    description: 'Jouer ton premier QCM chronométré.',
    metric: (_p, s) => s.quizPlayed,
  },
  {
    id: 'expert', name: 'Expert', icon: '🏆', goal: 1,
    description: 'Atteindre 80 % ou plus à un QCM.',
    metric: (p) => (bestScore(p) >= 80 ? 1 : 0),
  },
  {
    id: 'sans-faute', name: 'Sans faute', icon: '💯', goal: 1,
    description: 'Avoir 100 % à un QCM.',
    metric: (_p, s) => s.quizPerfect,
  },
  {
    id: 'serie', name: 'Série en cours', icon: '🔥', goal: 3,
    description: 'Enchaîner 3 QCM à 80 % ou plus.',
    metric: (_p, s) => s.bestQuizStreak,
    rare: true,
  },
  {
    id: 'expertes', name: 'Maths Expertes', icon: '🎯', goal: 1,
    description: 'Atteindre 80 % au QCM Maths Expertes.',
    metric: (p) => ((p.bestScores.expertes ?? 0) >= 80 ? 1 : 0),
    rare: true,
  },
  {
    id: 'zero-expertes', name: 'Zéro pointé Expertes', icon: '🫠', goal: 1,
    description: 'Avoir 0 bonne réponse au QCM Maths Expertes. Ça arrive, même aux meilleurs.',
    metric: (_p, s) => s.quizExpertesZero,
    rare: true,
  },
  {
    id: 'infatigable', name: 'Infatigable', icon: '♾️', goal: 20,
    description: 'Générer 20 exercices avec le générateur.',
    metric: (p) => p.generated,
  },
  {
    id: 'duelliste', name: 'Duelliste', icon: '⚔️', goal: 1,
    description: 'Jouer ton premier duel entre potes.',
    metric: (_p, s) => s.duelsPlayed,
  },
  {
    id: 'champion', name: 'Champion', icon: '🥇', goal: 1,
    description: 'Terminer un duel à la première place.',
    metric: (_p, s) => s.duelWins,
    rare: true,
  },
  {
    id: 'archiviste', name: 'Archiviste', icon: '📁', goal: 1,
    description: 'Garder ton premier cours importé (PDF, LibreOffice…).',
    metric: (_p, s) => s.docsAdded,
  },
  {
    id: 'scanneur', name: 'Œil de lynx', icon: '📷', goal: 1,
    description: 'Scanner une page de cours papier avec la caméra.',
    metric: (_p, s) => s.photosScanned,
  },
  {
    id: 'createur', name: 'Créateur de l’appli', icon: '⭐', goal: 1,
    description: `Faire partie de l’équipée qui a créé ${site.appName}.`,
    metric: (_p, _s, creator) => (creator ? 1 : 0),
    rare: true,
  },
]

export type AchievementState = Achievement & { value: number; unlocked: boolean }

export function achievementStates(progress: Progress, stats: AchievementStats, creator: boolean): AchievementState[] {
  return achievements.map((a) => {
    const value = Math.min(a.goal, Math.max(0, a.metric(progress, stats, creator)))
    return { ...a, value, unlocked: value >= a.goal }
  })
}

const STATS_KEY = 'mathlycee-stats-v1'
const UNLOCKED_KEY = 'mathlycee-achievements-v1'

export function loadStats(): AchievementStats {
  try {
    const raw = localStorage.getItem(STATS_KEY)
    return raw ? { ...emptyStats, ...(JSON.parse(raw) as Partial<AchievementStats>) } : emptyStats
  } catch {
    return emptyStats
  }
}

export function persistStats(stats: AchievementStats) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)) } catch { /* mémoire pleine */ }
}

export function loadUnlocked(): string[] {
  try {
    const raw = localStorage.getItem(UNLOCKED_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function persistUnlocked(ids: string[]) {
  try { localStorage.setItem(UNLOCKED_KEY, JSON.stringify(ids)) } catch { /* mémoire pleine */ }
}
