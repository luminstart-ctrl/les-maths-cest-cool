import { useMemo, useState } from 'react'
import { Award, Check, Lock, Sparkles } from 'lucide-react'
import type { AchievementState } from './achievements'

type Props = {
  states: AchievementState[]
  creator: boolean
  onGoCompte: () => void
}

export default function Achievements({ states, creator, onGoCompte }: Props) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all')
  const unlocked = states.filter((a) => a.unlocked).length
  const pct = Math.round((unlocked / states.length) * 100)
  const shown = useMemo(
    () => states.filter((a) => filter === 'all' || (filter === 'unlocked' ? a.unlocked : !a.unlocked)),
    [states, filter],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-black text-slate-900 sm:text-3xl"><Award size={28} className="text-amber-500" /> Mes succès</h1>
        <p className="mt-1 text-slate-500">Fais des trucs dans l’appli, tu débloques des badges. Simple.</p>
      </div>

      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-3xl ring-2 ring-white/30">🏅</div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-black uppercase tracking-widest text-white/80">Collection</div>
            <div className="mt-1 text-3xl font-black">{unlocked} <span className="text-lg font-bold text-white/70">/ {states.length} débloqués</span></div>
            <div className="mt-3 h-2.5 max-w-md overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${pct}%` }} />
            </div>
          </div>
          {creator && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1.5 text-xs font-black text-amber-950"><Sparkles size={13} /> Créateur de l’appli</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['all', `Tous (${states.length})`],
          ['unlocked', `Débloqués (${unlocked})`],
          ['locked', `À débloquer (${states.length - unlocked})`],
        ] as const).map(([id, label]) => (
          <button key={id} onClick={() => setFilter(id)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${filter === id ? 'bg-slate-900 text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'}`}>{label}</button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((a) => (
          <div key={a.id} className={`relative overflow-hidden rounded-2xl p-5 shadow-sm transition ${a.unlocked ? 'bg-white ring-1 ring-amber-200' : 'bg-slate-100/70 ring-1 ring-slate-200'}`}>
            {a.unlocked && a.rare && <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-black uppercase text-amber-700">Rare</span>}
            <div className="flex items-start gap-3">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${a.unlocked ? 'bg-amber-50' : 'bg-slate-200/70 grayscale'}`}>{a.icon}</div>
              <div className="min-w-0 flex-1">
                <h2 className={`font-extrabold ${a.unlocked ? 'text-slate-900' : 'text-slate-500'}`}>{a.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{a.description}</p>
              </div>
              <span className={`shrink-0 ${a.unlocked ? 'text-emerald-500' : 'text-slate-400'}`}>{a.unlocked ? <Check size={17} /> : <Lock size={15} />}</span>
            </div>
            {!a.unlocked && (
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[10px] font-bold text-slate-400"><span>Progression</span><span>{a.value}/{a.goal}</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-400" style={{ width: `${(a.value / a.goal) * 100}%` }} /></div>
              </div>
            )}
            {a.unlocked && <p className="mt-4 text-[11px] font-black uppercase tracking-wide text-emerald-600">Débloqué ✅</p>}
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-slate-400">
        Les succès sont gardés sur cet appareil. Connecte-toi pour synchroniser ta progression et ton profil.{' '}
        <button onClick={onGoCompte} className="font-bold text-indigo-600 hover:underline">Voir mon compte</button>
      </p>
    </div>
  )
}
