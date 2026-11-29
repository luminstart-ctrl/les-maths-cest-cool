import type { LevelId } from './data'

export type Onboarding = {
  done: boolean
  recommendedLevel: LevelId | null
  diagnosticScore: number | null
  completedChapters: string[]
  masteredThemes: string[]
  focusThemes: string[]
}

export type Progress = {
  doneChapters: string[]
  doneExercises: string[]
  bestScores: Partial<Record<LevelId, number>>
  generated: number
  pseudo: string
  onboarding: Onboarding
}

export const emptyOnboarding: Onboarding = {
  done: false,
  recommendedLevel: null,
  diagnosticScore: null,
  completedChapters: [],
  masteredThemes: [],
  focusThemes: [],
}

export const emptyProgress: Progress = {
  doneChapters: [],
  doneExercises: [],
  bestScores: {},
  generated: 0,
  pseudo: '',
  onboarding: emptyOnboarding,
}
