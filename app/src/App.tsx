import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import confetti from 'canvas-confetti'
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FileUp,
  Clock,
  Dices,
  Home as HomeIcon,
  Lightbulb,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Timer,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { chapters, levels, quizQuestions, themes } from './data'
import type { Chapter, LevelId, QuizQuestion } from './data'
import { generateExercise, generatorKinds } from './generator'
import type { GeneratedExercise } from './generator'
import Account from './Account'
import Admin from './Admin'
import Succes from './Succes'
import CourseDocs from './CourseDocs'
import Duel from './Duel'
import Legal from './Legal'
import Onboarding from './Onboarding'
import Social from './Social'
import {
  achievementStates, loadStats, loadUnlocked, persistStats, persistUnlocked,
} from './achievements'
import type { AchievementState, AchievementStats } from './achievements'
import {
  fetchBan, fetchMaintenance, fetchPseudo, isCreator, subscribeMaintenance,
  subscribeModeration, subscribeOwnBan, supabase, syncProgress,
} from './supabase'
import type { MaintenanceState } from './supabase'
import { emptyOnboarding, emptyProgress } from './types'
import type { Onboarding as OnboardingData, Progress } from './types'
import { site } from './site'

type Tab = 'accueil' | 'cours' | 'exercices' | 'quiz' | 'generateur' | 'progression' | 'classement' | 'duels' | 'compte' | 'mes-cours' | 'succes' | 'legal' | 'admin'
type LegalSection = 'mentions' | 'confidentialite' | 'securite' | 'cgu'
type Filter = LevelId | 'all'

const STORAGE_KEY = 'mathlycee-progress-v1'

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress
    const saved = JSON.parse(raw) as Partial<Progress>
    return {
      ...emptyProgress,
      ...saved,
      onboarding: { ...emptyOnboarding, ...(saved.onboarding ?? {}) },
    }
  } catch {
    return emptyProgress
  }
}

const levelName = (id: LevelId) => levels.find((l) => l.id === id)?.name ?? id

function shuffle<T>(array: T[]): T[] {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function Badge({ children, tone = 'indigo' }: { children: ReactNode; tone?: string }) {
  const styles: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${styles[tone] ?? styles.indigo}`}>
      {children}
    </span>
  )
}

function Formula({ children }: { children: string }) {
  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 font-mono text-sm font-semibold text-indigo-800 sm:text-base">
      {children}
    </div>
  )
}

function ProgressBar({ value, color = 'bg-indigo-500' }: { value: number; color?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

function LevelFilter({ value, onChange }: { value: Filter; onChange: (v: Filter) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange('all')}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${value === 'all' ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}
      >
        Tous les niveaux
      </button>
      {levels.map((level) => (
        <button
          key={level.id}
          onClick={() => onChange(level.id)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${value === level.id ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}
        >
          {level.icon} {level.name}
        </button>
      ))}
    </div>
  )
}

function Home({ progress, go, successCount, successTotal }: { progress: Progress; go: (tab: Tab) => void; successCount: number; successTotal: number }) {
  const total = chapters.length
  const done = progress.doneChapters.length
  const pct = Math.round((done / total) * 100)
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-8 text-white shadow-soft sm:p-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
            <Sparkles size={14} /> De la Seconde aux Maths Expertes
          </div>
          <h1 className="text-3xl font-black leading-tight sm:text-5xl">Les maths, enfin claires.</h1>
          <p className="mt-4 text-base leading-relaxed text-indigo-100 sm:text-lg">
            Cours écrits simplement, exercices corrigés, QCM chronométrés et générateur d’exercices infini.
            Avance à ton rythme, du programme de Seconde jusqu’aux Maths Expertes de Terminale.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => go('cours')} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5">
              Commencer les cours <ArrowRight size={18} />
            </button>
            <button onClick={() => go('quiz')} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25">
              <Timer size={18} /> Faire un QCM
            </button>
            <button onClick={() => go('duels')} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25">
              <Swords size={18} /> Duels entre potes
            </button>
            <button onClick={() => go('classement')} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25">
              <Trophy size={18} /> Classement
            </button>
            <button onClick={() => go('mes-cours')} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25">
              <FileUp size={18} /> Scanner un cours
            </button>
          </div>
        </div>
      </section>

      {progress.onboarding.recommendedLevel && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900">
          <div className="flex items-center gap-2">
            <Target size={18} />
            <span>
              Ton test de positionnement te conseille de démarrer par <strong>{levelName(progress.onboarding.recommendedLevel)}</strong>.
            </span>
          </div>
          <button onClick={() => go('cours')} className="inline-flex items-center gap-1 font-bold text-indigo-700 hover:text-indigo-900">
            Voir les cours <ChevronRight size={16} />
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="text-sm font-semibold text-slate-500">Chapitres réalisés</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{done}<span className="text-lg text-slate-400"> / {total}</span></div>
          <div className="mt-3"><ProgressBar value={pct} /></div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="text-sm font-semibold text-slate-500">Exercices validés</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{progress.doneExercises.length}</div>
          <div className="mt-3 text-xs text-slate-400">Chaque correction lue compte !</div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="text-sm font-semibold text-slate-500">Exercices générés</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{progress.generated}</div>
          <div className="mt-3 text-xs text-slate-400">Entraînement sans fin.</div>
        </div>
        <button onClick={() => go('succes')} className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-5 text-left shadow-sm ring-1 ring-amber-200 transition hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-700"><Award size={16} /> Succès débloqués</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{successCount}<span className="text-lg text-amber-500"> / {successTotal}</span></div>
          <div className="mt-3 text-xs font-bold text-amber-700">Voir ma collection →</div>
        </button>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-extrabold text-slate-900">Choisis ton niveau</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {levels.map((level) => {
            const chapterCount = chapters.filter((c) => c.levelId === level.id).length
            const doneCount = chapters.filter((c) => c.levelId === level.id && progress.doneChapters.includes(c.id)).length
            return (
              <button
                key={level.id}
                onClick={() => go('cours')}
                className={`group rounded-2xl bg-white p-5 text-left shadow-sm ring-1 transition hover:-translate-y-1 hover:shadow-lg ${progress.onboarding.recommendedLevel === level.id ? 'ring-2 ring-indigo-400' : 'ring-slate-100'}`}
              >
                <div className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${level.gradient} text-xl`}>{level.icon}</div>
                <div className="font-extrabold text-slate-900">
                  {level.name}
                  {progress.onboarding.recommendedLevel === level.id && (
                    <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-black text-indigo-700">CONSEILLÉ</span>
                  )}
                </div>
                <div className="text-sm text-slate-500">{level.tagline}</div>
                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>{doneCount}/{chapterCount} chapitres</span>
                  <ChevronRight size={16} className="transition group-hover:translate-x-1" />
                </div>
                <div className="mt-2"><ProgressBar value={(doneCount / chapterCount) * 100} /></div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ChapterModal({ chapter, progress, toggleChapter, toggleExercise, close }: {
  chapter: Chapter
  progress: Progress
  toggleChapter: (id: string) => void
  toggleExercise: (id: string) => void
  close: () => void
}) {
  const [shown, setShown] = useState<Record<string, boolean>>({})
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm" onClick={close}>
      <div className="my-4 w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="indigo">{levelName(chapter.levelId)}</Badge>
              <Badge tone="slate">{chapter.theme}</Badge>
            </div>
            <h2 className="text-2xl font-black text-slate-900">{chapter.title}</h2>
            <p className="mt-2 text-slate-600">{chapter.intro}</p>
          </div>
          <button onClick={close} className="rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200" aria-label="Fermer"><X size={20} /></button>
        </div>

        <div className="mt-6 space-y-4">
          {chapter.course.map((section, i) => (
            <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
              <h3 className="font-extrabold text-slate-900">{section.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{section.text}</p>
              {section.formula && <div className="mt-3"><Formula>{section.formula}</Formula></div>}
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
          <h3 className="flex items-center gap-2 font-extrabold text-emerald-900"><Target size={18} /> À retenir</h3>
          <ul className="mt-3 space-y-2">
            {chapter.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-emerald-900"><Check size={16} className="mt-0.5 shrink-0" /> {point}</li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <h3 className="mb-3 font-extrabold text-slate-900">S’entraîner</h3>
          <div className="space-y-3">
            {chapter.exercises.map((ex) => (
              <div key={ex.id} className="rounded-2xl border border-slate-200 p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-slate-800">{ex.question}</p>
                  <Badge tone={ex.difficulty === 'difficile' ? 'amber' : 'slate'}>{ex.difficulty}</Badge>
                </div>
                <button onClick={() => setShown({ ...shown, [ex.id]: !shown[ex.id] })} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800">
                  <Lightbulb size={16} /> {shown[ex.id] ? 'Masquer la correction' : 'Voir la correction'}
                </button>
                {shown[ex.id] && (
                  <div className="mt-3 space-y-2 rounded-xl bg-indigo-50 p-4 text-sm">
                    <div><span className="font-bold text-indigo-900">Indice : </span><span className="text-indigo-800">{ex.hint}</span></div>
                    <div><span className="font-bold text-indigo-900">Réponse : </span><span className="text-indigo-800">{ex.answer}</span></div>
                    <div className="leading-relaxed text-slate-700">{ex.correction}</div>
                  </div>
                )}
                <button
                  onClick={() => toggleExercise(ex.id)}
                  className={`mt-3 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold ${progress.doneExercises.includes(ex.id) ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {progress.doneExercises.includes(ex.id) ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                  {progress.doneExercises.includes(ex.id) ? 'Exercice validé' : 'Marquer comme fait'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          <button
            onClick={() => toggleChapter(chapter.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold ${progress.doneChapters.includes(chapter.id) ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
          >
            {progress.doneChapters.includes(chapter.id) ? <CheckCircle2 size={18} /> : <Check size={18} />}
            {progress.doneChapters.includes(chapter.id) ? 'Chapitre terminé' : 'Marquer le chapitre comme terminé'}
          </button>
          <button onClick={close} className="rounded-xl bg-slate-100 px-4 py-2.5 font-bold text-slate-600 hover:bg-slate-200">Fermer</button>
        </div>
      </div>
    </div>
  )
}

function Courses({ progress, toggleChapter, toggleExercise }: {
  progress: Progress
  toggleChapter: (id: string) => void
  toggleExercise: (id: string) => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const [theme, setTheme] = useState('Tous')
  const [selected, setSelected] = useState<Chapter | null>(null)
  const filtered = chapters.filter((c) => (filter === 'all' || c.levelId === filter) && (theme === 'Tous' || c.theme === theme))
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Les cours</h1>
        <p className="mt-1 text-slate-500">22 chapitres, écrits pour être compris du premier coup.</p>
      </div>
      <LevelFilter value={filter} onChange={setFilter} />
      <div className="flex flex-wrap gap-2">
        {['Tous', ...themes].map((t) => (
          <button key={t} onClick={() => setTheme(t)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${theme === t ? 'bg-indigo-600 text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'}`}>{t}</button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((chapter) => {
          const done = progress.doneChapters.includes(chapter.id)
          return (
            <button key={chapter.id} onClick={() => setSelected(chapter)} className="group flex items-start gap-4 rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                {done ? <CheckCircle2 size={20} /> : <BookOpen size={20} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="slate">{levelName(chapter.levelId)}</Badge>
                  <Badge>{chapter.theme}</Badge>
                </div>
                <h3 className="mt-2 font-extrabold text-slate-900">{chapter.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{chapter.intro}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-600">Lire le chapitre <ChevronRight size={14} className="transition group-hover:translate-x-1" /></span>
              </div>
            </button>
          )
        })}
      </div>
      {filtered.length === 0 && <div className="rounded-2xl bg-white p-10 text-center text-slate-500">Aucun chapitre pour ce filtre.</div>}
      {selected && (
        <ChapterModal chapter={selected} progress={progress} toggleChapter={toggleChapter} toggleExercise={toggleExercise} close={() => setSelected(null)} />
      )}
    </div>
  )
}

function Exercises({ progress, toggleExercise }: { progress: Progress; toggleExercise: (id: string) => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [shown, setShown] = useState<Record<string, boolean>>({})
  const list = chapters.flatMap((c) => c.exercises.map((e) => ({ ...e, chapter: c }))).filter((e) => filter === 'all' || e.chapter.levelId === filter)
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Exercices corrigés</h1>
        <p className="mt-1 text-slate-500">Un exercice par chapitre, avec indice et correction détaillée.</p>
      </div>
      <LevelFilter value={filter} onChange={setFilter} />
      <div className="space-y-3">
        {list.map((ex) => (
          <div key={ex.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="slate">{levelName(ex.chapter.levelId)}</Badge>
              <Badge>{ex.chapter.title}</Badge>
              <Badge tone={ex.difficulty === 'difficile' ? 'amber' : 'emerald'}>{ex.difficulty}</Badge>
            </div>
            <p className="mt-3 font-semibold text-slate-800">{ex.question}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setShown({ ...shown, [ex.id]: !shown[ex.id] })} className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-100">
                <Lightbulb size={16} /> {shown[ex.id] ? 'Masquer la correction' : 'Voir la correction'}
              </button>
              <button onClick={() => toggleExercise(ex.id)} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${progress.doneExercises.includes(ex.id) ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                {progress.doneExercises.includes(ex.id) ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                {progress.doneExercises.includes(ex.id) ? 'Fait' : 'Marquer comme fait'}
              </button>
            </div>
            {shown[ex.id] && (
              <div className="mt-3 space-y-1 rounded-xl bg-indigo-50 p-4 text-sm">
                <div><span className="font-bold text-indigo-900">Indice : </span>{ex.hint}</div>
                <div><span className="font-bold text-indigo-900">Réponse : </span>{ex.answer}</div>
                <div className="pt-1 text-slate-700">{ex.correction}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Quiz({ onScore }: { onScore: (level: LevelId, score: number, correct: number) => void }) {
  const [level, setLevel] = useState<LevelId | 'all'>('all')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [revealed, setRevealed] = useState(false)
  const [seconds, setSeconds] = useState(300)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)

  const current = questions[index]
  const score = useMemo(() => questions.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0), [questions, answers])

  function finish() {
    if (!running || finished) return
    setRunning(false)
    setFinished(true)
    if (questions.length > 0) {
      const pct = Math.round((score / questions.length) * 100)
      const target: LevelId = level === 'all' ? questions[0].levelId : level
      onScore(target, pct, score)
      if (pct >= 80) confetti({ particleCount: 120, spread: 70, origin: { y: 0.7 } })
    }
  }

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => {
    if (running && seconds === 0) finish()
  }, [seconds, running])

  function start() {
    const pool = level === 'all' ? quizQuestions : quizQuestions.filter((q) => q.levelId === level)
    const picked = shuffle(pool).slice(0, 10)
    setQuestions(picked)
    setIndex(0)
    setAnswers([])
    setRevealed(false)
    setSeconds(300)
    setFinished(false)
    setRunning(true)
  }

  function answer(choice: number) {
    if (revealed || !running) return
    setAnswers([...answers, choice])
    setRevealed(true)
  }

  function next() {
    if (index + 1 >= questions.length) {
      finish()
      return
    }
    setIndex(index + 1)
    setRevealed(false)
  }

  if (!running && !finished) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">QCM chronométré</h1>
          <p className="mt-1 text-slate-500">10 questions, 5 minutes. Une explication après chaque réponse.</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <div className="font-bold text-slate-800">Choisis le niveau :</div>
          <div className="mt-3"><LevelFilter value={level} onChange={setLevel} /></div>
          <button onClick={start} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-lg hover:bg-indigo-700">
            <Timer size={18} /> Démarrer le QCM
          </button>
        </div>
      </div>
    )
  }

  if (finished) {
    const pct = questions.length ? Math.round((score / questions.length) * 100) : 0
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-soft ring-1 ring-slate-100">
        <div className="text-5xl">{pct >= 80 ? '🏆' : pct >= 50 ? '👏' : '💪'}</div>
        <h1 className="mt-4 text-3xl font-black text-slate-900">{score} / {questions.length}</h1>
        <p className="mt-2 text-slate-500">{pct}% de bonnes réponses — ton meilleur score est enregistré dans ta progression.</p>
        <div className="mt-5"><ProgressBar value={pct} color={pct >= 80 ? 'bg-emerald-500' : 'bg-indigo-500'} /></div>
        <div className="mt-7 flex justify-center gap-3">
          <button onClick={start} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"><RotateCcw size={18} /> Rejouer</button>
          <button onClick={() => { setFinished(false); setRunning(false) }} className="rounded-xl bg-slate-100 px-5 py-3 font-bold text-slate-600 hover:bg-slate-200">Changer de niveau</button>
        </div>
      </div>
    )
  }

  const chosen = answers[index]
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-100">
        <div className="font-bold text-slate-800">Question {index + 1} / {questions.length}</div>
        <div className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono font-bold ${seconds <= 30 ? 'bg-rose-100 text-rose-700' : 'bg-indigo-50 text-indigo-700'}`}>
          <Clock size={16} /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </div>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
        <div className="mb-3 flex gap-2"><Badge tone="slate">{levelName(current.levelId)}</Badge><Badge>{current.theme}</Badge></div>
        <h2 className="text-xl font-extrabold leading-snug text-slate-900">{current.question}</h2>
        <div className="mt-5 space-y-2">
          {current.choices.map((choice, i) => {
            const isCorrect = i === current.correct
            const isChosen = chosen === i
            let style = 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50'
            if (revealed && isCorrect) style = 'border-emerald-400 bg-emerald-50'
            else if (revealed && isChosen) style = 'border-rose-400 bg-rose-50'
            return (
              <button key={i} onClick={() => answer(i)} disabled={revealed} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left font-semibold text-slate-700 transition ${style}`}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{choice}</span>
                {revealed && isCorrect && <CheckCircle2 size={20} className="text-emerald-600" />}
                {revealed && isChosen && !isCorrect && <X size={20} className="text-rose-600" />}
              </button>
            )
          })}
        </div>
        {revealed && (
          <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-900">
            <span className="font-bold">Explication : </span>{current.explanation}
          </div>
        )}
        <div className="mt-6 flex justify-end">
          <button onClick={next} disabled={!revealed} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 font-bold text-white disabled:opacity-40">
            {index + 1 >= questions.length ? 'Voir mon score' : 'Question suivante'} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

function Generator({ progress, onGenerated }: { progress: Progress; onGenerated: () => void }) {
  const [kind, setKind] = useState('derivee')
  const [exercise, setExercise] = useState<GeneratedExercise | null>(null)
  const [input, setInput] = useState('')
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(false)

  function generate() {
    setExercise(generateExercise(kind))
    setInput('')
    setChecked(false)
    onGenerated()
  }

  function check() {
    if (!exercise || input.trim() === '') return
    const ok = Math.abs(parseFloat(input.replace(',', '.')) - parseFloat(exercise.answer)) < 1e-6
    setCorrect(ok)
    setChecked(true)
    if (ok) confetti({ particleCount: 60, spread: 55, origin: { y: 0.8 } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Générateur d’exercices</h1>
        <p className="mt-1 text-slate-500">Des exercices infinis, avec correction immédiate. {progress.generated} générés jusqu’ici.</p>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <div className="font-bold text-slate-800">Type d’exercice</div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {generatorKinds.map((k) => (
            <button key={k.id} onClick={() => { setKind(k.id); setExercise(null); setChecked(false) }} className={`rounded-xl px-3 py-3 text-sm font-bold transition ${kind === k.id ? 'bg-indigo-600 text-white shadow' : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'}`}>
              <span className="mr-1">{k.icon}</span>{k.label}
            </button>
          ))}
        </div>
        <button onClick={generate} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-bold text-white hover:bg-slate-700">
          <Dices size={18} /> Nouvel exercice
        </button>
      </div>
      {exercise && (
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{exercise.theme}</Badge>
            <Badge tone="slate">Généré aléatoirement</Badge>
          </div>
          <h2 className="mt-4 text-xl font-extrabold leading-snug text-slate-900">{exercise.question}</h2>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <input
              value={input}
              onChange={(e) => { setInput(e.target.value); setChecked(false) }}
              onKeyDown={(e) => { if (e.key === 'Enter') check() }}
              placeholder="Ta réponse (un nombre)"
              className="w-full max-w-xs rounded-xl border border-slate-300 px-4 py-3 font-mono text-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button onClick={check} className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700">Vérifier</button>
            <button onClick={() => setChecked(true)} className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"><Lightbulb size={16} /> Indice / correction</button>
          </div>
          {checked && (
            <div className={`mt-4 rounded-xl p-4 text-sm leading-relaxed ${correct ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
              <div className="font-bold">{correct ? '✅ Bravo, c’est juste !' : `Pas tout à fait — la réponse est ${exercise.answer}.`}</div>
              <div className="mt-2"><span className="font-bold">Indice : </span>{exercise.hint}</div>
              <div className="mt-1">{exercise.correction}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Progression({ progress, reset, onRetest, states, onGoSuccess }: { progress: Progress; reset: () => void; onRetest: () => void; states: AchievementState[]; onGoSuccess: () => void }) {
  const bestScores = Object.values(progress.bestScores) as number[]
  const average = bestScores.length ? Math.round(bestScores.reduce((a, b) => a + b, 0) / bestScores.length) : 0
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Ma progression</h1>
        <p className="mt-1 text-slate-500">Tout est sauvegardé sur cet appareil, dans ton navigateur.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
        <div>
          <div className="text-xs font-black uppercase tracking-wide text-indigo-500">Ton positionnement</div>
          <div className="mt-1 font-bold text-indigo-900">
            Niveau conseillé : {progress.onboarding.recommendedLevel ? levelName(progress.onboarding.recommendedLevel) : 'à définir'}
            {progress.onboarding.diagnosticScore !== null && ` · ${progress.onboarding.diagnosticScore}/8 au test`}
          </div>
          {progress.onboarding.focusThemes.length > 0 && (
            <div className="mt-1 text-xs text-indigo-700">Priorités : {progress.onboarding.focusThemes.join(', ')}</div>
          )}
        </div>
        <button onClick={onRetest} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100">
          <RotateCcw size={15} /> Refaire le test
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="text-sm font-semibold text-slate-500">Chapitres terminés</div><div className="mt-1 text-3xl font-black text-slate-900">{progress.doneChapters.length}/{chapters.length}</div></div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="text-sm font-semibold text-slate-500">Meilleur score QCM</div><div className="mt-1 text-3xl font-black text-slate-900">{bestScores.length ? Math.max(...bestScores) : 0}%</div></div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="text-sm font-semibold text-slate-500">Score QCM moyen</div><div className="mt-1 text-3xl font-black text-slate-900">{average}%</div></div>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <h2 className="font-extrabold text-slate-900">Par niveau</h2>
        <div className="mt-4 space-y-5">
          {levels.map((level) => {
            const all = chapters.filter((c) => c.levelId === level.id)
            const done = all.filter((c) => progress.doneChapters.includes(c.id)).length
            return (
              <div key={level.id}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-700">{level.icon} {level.name}</span>
                  <span className="text-slate-500">{done}/{all.length}</span>
                </div>
                <ProgressBar value={(done / all.length) * 100} />
              </div>
            )
          })}
        </div>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-extrabold text-slate-900">Succès</h2>
          <button onClick={onGoSuccess} className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"><Award size={15} /> Voir les {states.length} succès <ChevronRight size={15} /></button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {states.slice(0, 12).map((b) => (
            <div key={b.id} className={`rounded-xl p-4 text-center ${b.unlocked ? 'bg-gradient-to-br from-amber-50 to-orange-50 ring-1 ring-amber-200' : 'bg-slate-50 opacity-50'}`}>
              <div className="text-2xl">{b.icon}</div>
              <div className="mt-1 text-xs font-bold text-slate-700">{b.name}</div>
              <div className="mt-1 text-[10px] font-semibold text-slate-400">{b.unlocked ? 'Débloqué' : `${b.value}/${b.goal}`}</div>
            </div>
          ))}
        </div>
      </div>
      <button onClick={reset} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">
        <RotateCcw size={16} /> Réinitialiser ma progression
      </button>
    </div>
  )
}

export default function App() {
  const sharedRoomCode = new URLSearchParams(window.location.search).get('salon')?.toUpperCase() ?? ''
  const [tab, setTab] = useState<Tab>(sharedRoomCode ? 'duels' : 'accueil')
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [stats, setStats] = useState<AchievementStats>(loadStats)
  const [user, setUser] = useState<User | null>(null)
  const [showOnboarding, setShowOnboarding] = useState(!progress.onboarding.done)
  const [legalSection, setLegalSection] = useState<LegalSection>('mentions')
  const [toast, setToast] = useState<AchievementState | null>(null)
  const [maintenance, setMaintenance] = useState<MaintenanceState>({ enabled: false, message: '' })
  const [banReason, setBanReason] = useState<string | null>(null)
  const [reportAlert, setReportAlert] = useState(false)
  const firstAchievementCheck = useRef(true)

  const applyBan = useCallback(async (userId: string) => {
    const reason = await fetchBan(userId)
    if (reason) {
      setBanReason(reason)
      setUser(null)
      if (supabase) await supabase.auth.signOut()
    } else setBanReason(null)
  }, [])

  const creator = isCreator(user?.email)
  const successStates = useMemo(() => achievementStates(progress, stats, creator), [progress, stats, creator])
  const successCount = successStates.filter((a) => a.unlocked).length

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  useEffect(() => persistStats(stats), [stats])

  useEffect(() => {
    const known = loadUnlocked()
    const now = successStates.filter((a) => a.unlocked)
    if (firstAchievementCheck.current) {
      firstAchievementCheck.current = false
      if (known.length === 0) persistUnlocked(now.map((a) => a.id))
      return
    }
    const fresh = now.find((a) => !known.includes(a.id))
    if (fresh) {
      persistUnlocked([...known, ...now.filter((a) => !known.includes(a.id)).map((a) => a.id)])
      setToast(fresh)
    }
  }, [successStates])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    let active = true
    const load = () => {
      void fetchMaintenance().then((state) => { if (active) setMaintenance(state) })
    }
    load()
    const unsubscribe = subscribeMaintenance(load)
    return () => { active = false; unsubscribe() }
  }, [])

  useEffect(() => {
    if (!user) return
    return subscribeOwnBan(user.id, () => void applyBan(user.id))
  }, [user, applyBan])

  useEffect(() => {
    if (!creator) return
    return subscribeModeration(() => {}, () => setReportAlert(true), 'moderation-alert')
  }, [creator])

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getSession().then(async ({ data }) => {
      const current = data.session?.user ?? null
      if (!active) return
      setUser(current)
      if (current) {
        void applyBan(current.id)
        const remote = await fetchPseudo(current.id)
        if (active && remote) setProgress((p) => (p.pseudo === remote ? p : { ...p, pseudo: remote }))
      }
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null
      setUser(current)
      if (current) {
        void applyBan(current.id)
        void fetchPseudo(current.id).then((remote) => {
          if (remote) setProgress((p) => (p.pseudo === remote ? p : { ...p, pseudo: remote }))
        })
      }
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user) return
    const timer = setTimeout(() => {
      void syncProgress(user, progress.pseudo, progress)
    }, 300)
    return () => clearTimeout(timer)
  }, [user, progress])

  function handleAuthChange(nextUser: User | null, pseudo?: string) {
    setUser(nextUser)
    if (pseudo) setProgress((p) => ({ ...p, pseudo }))
  }

  function handleAccountDeleted() {
    for (const key of [
      STORAGE_KEY,
      'mathlycee-stats-v1',
      'mathlycee-achievements-v1',
      'mathlycee-documents-v1',
    ]) localStorage.removeItem(key)
    setProgress(loadProgress())
    setStats(loadStats())
    setUser(null)
    setShowOnboarding(true)
    setTab('accueil')
  }

  function handleOnboardingDone(data: OnboardingData) {
    setProgress((p) => ({
      ...p,
      onboarding: data,
      doneChapters: Array.from(new Set([...p.doneChapters, ...data.completedChapters])),
    }))
    setShowOnboarding(false)
  }

  function toggleChapter(id: string) {
    setProgress((p) => ({
      ...p,
      doneChapters: p.doneChapters.includes(id) ? p.doneChapters.filter((x) => x !== id) : [...p.doneChapters, id],
    }))
  }
  function toggleExercise(id: string) {
    setProgress((p) => ({
      ...p,
      doneExercises: p.doneExercises.includes(id) ? p.doneExercises.filter((x) => x !== id) : [...p.doneExercises, id],
    }))
  }
  function onScore(level: LevelId, score: number, correct: number) {
    setProgress((p) => ({ ...p, bestScores: { ...p.bestScores, [level]: Math.max(p.bestScores[level] ?? 0, score) } }))
    setStats((s) => {
      const streak = score >= 80 ? s.quizStreak + 1 : 0
      return {
        ...s,
        quizPlayed: s.quizPlayed + 1,
        quizPerfect: score === 100 ? s.quizPerfect + 1 : s.quizPerfect,
        quizZero: correct === 0 ? s.quizZero + 1 : s.quizZero,
        quizExpertesPlayed: level === 'expertes' ? s.quizExpertesPlayed + 1 : s.quizExpertesPlayed,
        quizExpertesZero: level === 'expertes' && correct === 0 ? s.quizExpertesZero + 1 : s.quizExpertesZero,
        quizStreak: streak,
        bestQuizStreak: Math.max(s.bestQuizStreak, streak),
      }
    })
  }

  const nav: { id: Tab; label: string; icon: ReactNode; alert?: boolean }[] = [
    { id: 'accueil', label: 'Accueil', icon: <HomeIcon size={18} /> },
    { id: 'cours', label: 'Cours', icon: <BookOpen size={18} /> },
    { id: 'exercices', label: 'Exercices', icon: <ListChecks size={18} /> },
    { id: 'quiz', label: 'QCM', icon: <Timer size={18} /> },
    { id: 'generateur', label: 'Générateur', icon: <Dices size={18} /> },
    { id: 'progression', label: 'Progression', icon: <BarChart3 size={18} /> },
    { id: 'classement', label: 'Classement', icon: <Users size={18} /> },
    { id: 'duels', label: 'Duels', icon: <Swords size={18} /> },
    { id: 'compte', label: 'Compte', icon: <UserRound size={18} /> },
    { id: 'mes-cours', label: 'Mes cours', icon: <FileUp size={18} /> },
    { id: 'succes', label: 'Succès', icon: <Award size={18} /> },
    ...(creator ? [{ id: 'admin' as Tab, label: 'Console', icon: <ShieldAlert size={18} />, alert: reportAlert }] : []),
  ]

  if (banReason) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5 font-sans">
        <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-rose-100">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><ShieldAlert size={26} /></div>
          <h1 className="mt-4 text-xl font-black text-slate-900">Compte suspendu</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{banReason}</p>
          <p className="mt-3 text-xs text-slate-400">Si tu penses que c’est une erreur, écris à {site.contactEmail}.</p>
        </div>
      </div>
    )
  }

  if (maintenance.enabled && !creator) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5 font-sans">
        <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-100">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><ShieldAlert size={26} /></div>
          <h1 className="mt-4 text-xl font-black text-slate-900">Application en pause</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {maintenance.message || 'L’application est temporairement indisponible. Revient bientôt !'}
          </p>
          <p className="mt-3 text-xs text-slate-400">Cette page se met à jour automatiquement dès le retour de l’application.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-ink">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button onClick={() => setTab('accueil')} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow"><Trophy size={19} /></span>
            <span className="text-left">
              <span className="block text-sm font-black leading-tight text-slate-900">{site.appName}</span>
              <span className="block text-[10px] font-semibold text-slate-400">{site.tagline}</span>
            </span>
          </button>
          <nav className="flex flex-wrap items-center gap-1">
            {nav.map((item) => (
              <button
                key={item.id}
                onClick={() => { setTab(item.id); if (item.id === 'admin') setReportAlert(false) }}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition sm:px-3 sm:text-sm ${tab === item.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`}
              >
                {item.icon}<span className="hidden sm:inline">{item.label}</span>
                {item.alert && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500" />}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {maintenance.enabled && creator && (
          <button onClick={() => setTab('admin')} className="mb-5 flex w-full flex-wrap items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-left text-sm font-bold text-white shadow-sm hover:bg-rose-700">
            <ShieldAlert size={18} /> Mode arrêt actif : l’application est coupée pour tout le monde sauf toi. Ouvre la console pour la remettre en route.
          </button>
        )}
        {tab === 'accueil' && <Home progress={progress} go={setTab} successCount={successCount} successTotal={successStates.length} />}
        {tab === 'cours' && <Courses progress={progress} toggleChapter={toggleChapter} toggleExercise={toggleExercise} />}
        {tab === 'exercices' && <Exercises progress={progress} toggleExercise={toggleExercise} />}
        {tab === 'quiz' && <Quiz onScore={onScore} />}
        {tab === 'generateur' && <Generator progress={progress} onGenerated={() => setProgress((p) => ({ ...p, generated: p.generated + 1 }))} />}
        {tab === 'progression' && (
          <Progression
            progress={progress}
            reset={() => {
              setProgress(emptyProgress)
              setShowOnboarding(true)
            }}
            onRetest={() => setShowOnboarding(true)}
            states={successStates}
            onGoSuccess={() => setTab('succes')}
          />
        )}
        {tab === 'classement' && <Social user={user} progress={progress} onAuthChange={handleAuthChange} />}
        {tab === 'duels' && (
          <Duel
            user={user}
            progress={progress}
            initialJoinCode={sharedRoomCode}
            onDuelFinished={(won) => setStats((s) => ({ ...s, duelsPlayed: s.duelsPlayed + 1, duelWins: s.duelWins + (won ? 1 : 0) }))}
          />
        )}
        {tab === 'mes-cours' && (
          <CourseDocs
            onGoCourses={() => setTab('cours')}
            onDocumentAdded={(source) => setStats((s) => ({
              ...s,
              docsAdded: s.docsAdded + 1,
              photosScanned: s.photosScanned + (source === 'photo' ? 1 : 0),
            }))}
          />
        )}
        {tab === 'succes' && <Succes states={successStates} creator={creator} onGoCompte={() => setTab('compte')} />}
        {tab === 'legal' && <Legal key={legalSection} initial={legalSection} />}
        {tab === 'admin' && creator && user && (
          <Admin user={user} maintenance={maintenance} onMaintenanceChange={setMaintenance} />
        )}
        {tab === 'compte' && (
          <Account
            user={user}
            progress={progress}
            states={successStates}
            onGoSuccess={() => setTab('succes')}
            onPseudoChange={(pseudo) => setProgress((p) => ({ ...p, pseudo }))}
            onSignOut={() => setUser(null)}
            onAccountDeleted={handleAccountDeleted}
          />
        )}
      </main>
      <footer className="mx-auto max-w-6xl space-y-2 px-4 pb-10 text-center text-xs text-slate-400 sm:px-6">
        <p>Contenus originaux rédigés pour cette application — pas de copie de manuels scolaires.</p>
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1">
          {([
            ['mentions', 'Mentions légales'],
            ['confidentialite', 'Confidentialité'],
            ['securite', 'Sécurité'],
            ['cgu', 'Conditions d’utilisation'],
          ] as const).map(([id, label]) => (
            <button key={id} onClick={() => { setLegalSection(id); setTab('legal') }} className="font-semibold hover:text-indigo-600 hover:underline">{label}</button>
          ))}
        </p>
      </footer>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-2xl bg-slate-900 p-4 text-white shadow-2xl ring-1 ring-white/10">
          <span className="text-3xl">{toast.icon}</span>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">Succès débloqué !</div>
            <div className="font-extrabold">{toast.name}</div>
          </div>
          <button onClick={() => setToast(null)} className="ml-2 rounded-lg p-1 text-slate-400 hover:bg-white/10" aria-label="Fermer"><X size={16} /></button>
        </div>
      )}
      {showOnboarding && <Onboarding initial={progress.onboarding} onDone={handleOnboardingDone} />}
    </div>
  )
}

// Petit helpers encore utilisés par certains écrans
export { ChevronDown }
