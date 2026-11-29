import { useCallback, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { CheckCircle2, LogIn, LogOut, UserPlus, Users } from 'lucide-react'
import { levels } from './data'
import type { LevelId } from './data'
import { configProblem, fetchLeaderboard, onlineEnabled, subscribeLeaderboard, supabase } from './supabase'
import type { LeaderboardRow } from './supabase'
import ReportButton from './ReportButton'
import type { Progress } from './types'

type Props = {
  user: User | null
  progress: Progress
  onAuthChange: (user: User | null, pseudo?: string) => void
}

function scoreOf(row: LeaderboardRow, level: LevelId | 'all') {
  if (level === 'seconde') return row.best_seconde
  if (level === 'premiere') return row.best_premiere
  if (level === 'terminale') return row.best_terminale
  if (level === 'expertes') return row.best_expertes
  return row.best_seconde + row.best_premiere + row.best_terminale + row.best_expertes
}

export default function Social({ user, progress, onAuthChange }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pseudo, setPseudo] = useState(progress.pseudo)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [level, setLevel] = useState<LevelId | 'all'>('all')

  const refresh = useCallback(async () => {
    setRows(await fetchLeaderboard())
  }, [])

  useEffect(() => {
    void refresh()
    const unsubscribe = subscribeLeaderboard(() => void refresh())
    return unsubscribe
  }, [refresh])

  async function signUp() {
    if (!supabase || busy) return
    setBusy(true)
    setMessage('')
    const clean = pseudo.trim().slice(0, 24) || 'Élève'
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { pseudo: clean } },
    })
    if (error) setMessage(error.message)
    else if (data.session) {
      onAuthChange(data.user, clean)
      setMessage('Compte créé, bienvenue !')
    } else {
      setMessage('Compte créé ! Confirme ton adresse email, puis connecte-toi.')
    }
    setBusy(false)
  }

  async function signIn() {
    if (!supabase || busy) return
    setBusy(true)
    setMessage('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setMessage(error.message)
    else {
      onAuthChange(data.user)
      setMessage('Te voilà connecté !')
    }
    setBusy(false)
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    onAuthChange(null)
    setMessage('Tu es déconnecté.')
  }

  if (!onlineEnabled) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Classement entre amis</h1>
          <p className="mt-1 text-slate-500">Les comptes et le classement en ligne arrivent dès que la connexion est configurée.</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-relaxed text-amber-900">
          {configProblem
            ? 'La configuration Supabase semble incomplète ou invalide. Vérifie que l’URL commence bien par https:// et que tu as copié une clé publique valide : publishable key (sb_publishable_...) ou ancienne clé anon (eyJ..., 150+ caractères).'
            : 'La partie Supabase n’est pas encore renseignée dans ce projet. Une fois l’URL et la clé publique ajoutées, cette page affichera les comptes, le classement en direct et tes meilleurs scores.'}
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="font-extrabold text-slate-900">En attendant, tes scores locaux</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {levels.map((l) => (
              <div key={l.id} className="rounded-xl bg-slate-50 p-4 text-center">
                <div className="text-lg">{l.icon}</div>
                <div className="text-xs font-bold text-slate-500">{l.name}</div>
                <div className="mt-1 text-2xl font-black text-slate-900">{progress.bestScores[l.id] ?? 0}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const sorted = [...rows].sort((a, b) => scoreOf(b, level) - scoreOf(a, level)).slice(0, 20)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Classement entre amis</h1>
        <p className="mt-1 text-slate-500">Crée un compte, partage ton pseudo avec tes potes et compare tes scores en direct.</p>
      </div>

      {!user ? (
        <div className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <div className="mb-5 flex items-center gap-2 text-indigo-600">
            <Users size={20} />
            <h2 className="font-extrabold text-slate-900">Un compte gratuit pour entrer dans le classement</h2>
          </div>
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-700">
              Ton pseudo
              <input value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={24} placeholder="Ex. LéoMaths" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-semibold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="toi@exemple.fr" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-semibold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Mot de passe
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères minimum" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-semibold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </label>
          </div>
          {message && <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-800">{message}</p>}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button onClick={signUp} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
              <UserPlus size={17} /> Créer un compte
            </button>
            <button onClick={signIn} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 font-bold text-white hover:bg-slate-700 disabled:opacity-50">
              <LogIn size={17} /> Se connecter
            </button>
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">Ton email sert uniquement à te connecter. Il n’apparaît pas dans le classement.</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 p-5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={22} />
            <div>
              <div className="font-black">Connecté en tant que {progress.pseudo || user.email}</div>
              <div className="text-xs text-emerald-50">Tes scores se synchronisent automatiquement sur tous tes appareils.</div>
            </div>
          </div>
          <button onClick={signOut} className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-sm font-bold ring-1 ring-white/30 hover:bg-white/30">
            <LogOut size={16} /> Déconnexion
          </button>
        </div>
      )}

      {message && user && <p className="rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-800">{message}</p>}

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-extrabold text-slate-900">Le classement</h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Mise à jour en direct
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => setLevel('all')} className={`rounded-full px-3 py-1.5 text-xs font-bold ${level === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Score total</button>
          {levels.map((l) => (
            <button key={l.id} onClick={() => setLevel(l.id)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${level === l.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{l.icon} {l.name}</button>
          ))}
        </div>
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-100">
          {sorted.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">Personne n’est encore classé. Sois le premier à créer un compte !</div>
          ) : (
            sorted.map((row, i) => {
              const mine = user?.id === row.user_id
              const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(i + 1)
              return (
                <div key={row.user_id} className={`flex items-center gap-3 px-4 py-3 ${mine ? 'bg-indigo-50' : i % 2 ? 'bg-white' : 'bg-slate-50/60'}`}>
                  <span className="w-8 shrink-0 text-center text-sm font-black text-slate-500">{medal}</span>
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ${mine ? 'bg-indigo-600' : 'bg-slate-400'}`}>
                    {row.pseudo.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-slate-800">
                      {row.pseudo} {mine && <span className="text-xs font-semibold text-indigo-600">(toi)</span>}
                      {row.is_creator && <span className="ml-1 rounded-full bg-amber-200 px-1.5 py-0.5 text-[9px] font-black text-amber-900">⭐ Créateur</span>}
                    </div>
                    <div className="text-[11px] text-slate-400">{row.chapters_done} chapitres · {row.exercises_done} exercices</div>
                  </div>
                  <span className="font-mono text-lg font-black text-slate-900">{scoreOf(row, level)}<span className="text-xs text-slate-400">%</span></span>
                  {user && !mine && <ReportButton userId={row.user_id} pseudo={row.pseudo} />}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
