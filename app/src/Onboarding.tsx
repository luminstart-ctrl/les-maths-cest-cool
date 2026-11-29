import { useState } from 'react'
import { ArrowRight, Check, Sparkles, Target } from 'lucide-react'
import { chapters, diagnosticQuestions, levels, recommendedLevelFromScore, themes } from './data'
import type { LevelId } from './data'
import type { Onboarding as OnboardingData } from './types'
import { site } from './site'

type Props = {
  initial: OnboardingData
  onDone: (data: OnboardingData) => void
}

export default function Onboarding({ initial, onDone }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [chosenChapters, setChosenChapters] = useState<string[]>(initial.completedChapters)
  const [mastered, setMastered] = useState<string[]>(initial.masteredThemes)
  const [focus, setFocus] = useState<string[]>(initial.focusThemes)

  const score = diagnosticQuestions.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0)
  const recommended = recommendedLevelFromScore(score)
  const current = diagnosticQuestions[answers.length]

  function toggle(list: string[], set: (v: string[]) => void, value: string, max = 3) {
    if (list.includes(value)) set(list.filter((x) => x !== value))
    else set([...list, value].slice(-max))
  }

  function finish() {
    onDone({
      done: true,
      recommendedLevel: recommended,
      diagnosticScore: score,
      completedChapters: chosenChapters,
      masteredThemes: mastered,
      focusThemes: focus,
    })
  }

  const stepDots = [0, 1, 2, 3].map((i) => (
    <span key={i} className={`h-2 flex-1 rounded-full ${i <= step ? 'bg-indigo-500' : 'bg-slate-200'}`} />
  ))

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-900/70 p-3 backdrop-blur-sm sm:p-6">
      <div className="my-2 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center gap-2">{stepDots}</div>

        {step === 0 && (
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              <Sparkles size={14} /> Bienvenue sur {site.appName}
            </div>
            <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Commençons par faire connaissance.</h1>
            <p className="leading-relaxed text-slate-600">
              Un petit test de positionnement en 8 questions, sans pression et sans note. Il me sert à te conseiller le
              meilleur niveau pour commencer. Ensuite, tu me dis ce que tu as déjà vu et ce que tu veux travailler en priorité.
            </p>
            <div className="space-y-2 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
              <div>✅ 8 questions rapides, de la Seconde aux Maths Expertes</div>
              <div>✅ Un niveau conseillé personnalisé</div>
              <div>✅ Ton parcours s’adapte à ce que tu maîtrises déjà</div>
            </div>
            <button onClick={() => setStep(1)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-lg hover:bg-indigo-700">
              C’est parti <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            {current ? (
              <>
                <div className="text-sm font-bold text-indigo-600">Question {answers.length + 1} / {diagnosticQuestions.length}</div>
                <h2 className="text-xl font-extrabold leading-snug text-slate-900">{current.question}</h2>
                <div className="space-y-2">
                  {current.choices.map((choice, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        const next = [...answers, i]
                        setAnswers(next)
                        if (next.length === diagnosticQuestions.length) setStep(2)
                      }}
                      className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-left font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                        {String.fromCharCode(65 + i)}
                      </span>
                      {choice}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="font-semibold text-slate-600">Tu as répondu aux 8 questions. Voici ton résultat !</p>
            )}
            <button onClick={() => setStep(2)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-bold text-white">
              Voir mon résultat <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white">
              <div className="text-sm font-semibold text-indigo-100">Ton score de positionnement</div>
              <div className="mt-1 text-4xl font-black">{score} / {diagnosticQuestions.length}</div>
              <p className="mt-2 text-indigo-100">
                Niveau conseillé pour commencer : <strong>{levels.find((l) => l.id === recommended)?.name}</strong>
              </p>
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900">Quels chapitres as-tu déjà vus ?</h3>
              <p className="text-sm text-slate-500">Coche ceux que tu connais déjà, même approximativement.</p>
              <div className="mt-3 max-h-64 space-y-4 overflow-y-auto rounded-2xl border border-slate-200 p-4">
                {levels.map((level) => (
                  <div key={level.id}>
                    <div className="mb-2 text-xs font-black uppercase tracking-wide text-slate-400">{level.name}</div>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {chapters.filter((c) => c.levelId === level.id).map((chapter) => {
                        const checked = chosenChapters.includes(chapter.id)
                        return (
                          <label key={chapter.id} className={`flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold ${checked ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600 hover:bg-slate-50'}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggle(chosenChapters, setChosenChapters, chapter.id, 99)}
                              className="mt-0.5 accent-indigo-600"
                            />
                            {chapter.title}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => setStep(3)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700">
              Continuer <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="flex items-center gap-2 font-extrabold text-slate-900"><Check size={18} className="text-emerald-600" /> Ce que tu maîtrises le mieux</h3>
              <p className="text-sm text-slate-500">Choisis jusqu’à 3 thèmes.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <button
                    key={`m-${theme}`}
                    onClick={() => toggle(mastered, setMastered, theme)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${mastered.includes(theme) ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-extrabold text-slate-900"><Target size={18} className="text-indigo-600" /> Ce que tu veux apprendre en priorité</h3>
              <p className="text-sm text-slate-500">Choisis jusqu’à 3 thèmes.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <button
                    key={`f-${theme}`}
                    onClick={() => toggle(focus, setFocus, theme)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${focus.includes(theme) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900">
              On part du niveau <strong>{levels.find((l) => l.id === recommended)?.name}</strong>. Tu pourras toujours changer de niveau et refaire ce test depuis la page Progression.
            </div>
            <button onClick={finish} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-lg hover:bg-indigo-700">
              C’est parti ! <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
