import { useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import QRCode from 'qrcode'
import {
  ArrowLeft, Camera, Check, Clock, Copy, Crown, Hash, LogIn, Play, Plus, QrCode, SkipForward, Sparkles, Swords, Trophy, Users, X,
} from 'lucide-react'
import { chapters, levels, quizQuestions, themes } from './data'
import type { LevelId, QuizQuestion } from './data'
import {
  createDuelRoom, fetchDuelPlayers, fetchDuelRoom, joinDuelRoom, leaveDuelRoom, subscribeDuelRoom,
  updateDuelPlayer, updateDuelRoom,
} from './supabase'
import type { Difficulty, DuelConfig, DuelPlayer, DuelRoom } from './supabase'
import type { Progress } from './types'
import { site } from './site'
import ReportButton from './ReportButton'

type Props = { user: User | null; progress: Progress; initialJoinCode?: string; onDuelFinished?: (won: boolean) => void }
type View = 'menu' | 'create' | 'join' | 'room'

function parseDuelText(text: string) {
  const raw = text.trim()
  try {
    const url = new URL(raw)
    return (url.searchParams.get('salon') ?? '').toUpperCase().slice(0, 5)
  } catch {
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5)
  }
}

const difficulties: { id: Difficulty; label: string; icon: string }[] = [
  { id: 'mixte', label: 'Mixte', icon: '🎲' },
  { id: 'facile', label: 'Facile', icon: '🌱' },
  { id: 'moyen', label: 'Moyen', icon: '📐' },
  { id: 'difficile', label: 'Difficile', icon: '🔥' },
]

const difficultyLevels: Record<Difficulty, LevelId[]> = {
  mixte: ['seconde', 'premiere', 'terminale', 'expertes'],
  facile: ['seconde'],
  moyen: ['premiere'],
  difficile: ['terminale', 'expertes'],
}

function seedFromCode(code: string) {
  let h = 2166136261
  for (let i = 0; i < code.length; i++) {
    h ^= code.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = [...items]
  let s = seed
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function buildQuestions(room: DuelRoom): QuizQuestion[] {
  let pool = quizQuestions
  if (room.chapters.length > 0) {
    const keys = new Set(chapters.filter((c) => room.chapters.includes(c.id)).map((c) => `${c.levelId}:${c.theme}`))
    pool = pool.filter((q) => keys.has(`${q.levelId}:${q.theme}`))
  } else {
    if (room.levelId !== 'all') pool = pool.filter((q) => q.levelId === room.levelId)
    if (room.theme !== 'all') pool = pool.filter((q) => q.theme === room.theme)
  }
  let filtered = pool.filter((q) => difficultyLevels[room.difficulty].includes(q.levelId))
  if (filtered.length < room.questionCount) filtered = pool
  return seededShuffle(filtered, seedFromCode(room.code)).slice(0, room.questionCount)
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
      {children}
    </button>
  )
}

export default function Duel({ user, progress, initialJoinCode, onDuelFinished }: Props) {
  const [view, setView] = useState<View>('menu')
  const [config, setConfig] = useState<DuelConfig>({ theme: 'all', levelId: 'all', chapters: [], questionCount: 5, difficulty: 'mixte' })
  const [joinCode, setJoinCode] = useState('')
  const [room, setRoom] = useState<DuelRoom | null>(null)
  const [players, setPlayers] = useState<DuelPlayer[]>([])
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [seconds, setSeconds] = useState(20)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [scanning, setScanning] = useState(false)
  const [scanMessage, setScanMessage] = useState('')
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const scannerRef = useRef<{ stop: () => void } | null>(null)
  const countedRooms = useRef<Set<string>>(new Set())

  const isHost = !!user && !!room && user.id === room.host_id
  const questions = useMemo(() => (room ? buildQuestions(room) : []), [room?.code, room?.chapters, room?.difficulty, room?.questionCount, room?.levelId, room?.theme])
  const current = room?.status === 'live' ? questions[room.current_question - 1] : undefined

  useEffect(() => {
    if (!room) return
    void fetchDuelPlayers(room.id).then(setPlayers)
    const unsubscribe = subscribeDuelRoom(
      room.id,
      () => { void fetchDuelRoom(room.code).then((fresh) => { if (fresh) setRoom(fresh) }) },
      () => { void fetchDuelPlayers(room.id).then(setPlayers) },
    )
    return unsubscribe
    // L’identifiant et le code du salon ne changent pas pendant la partie.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id])

  useEffect(() => {
    if (room?.status !== 'live') return
    setSeconds(20)
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [room?.status, room?.current_question])

  async function advance() {
    if (!room) return
    if (room.current_question >= room.questionCount) await updateDuelRoom(room.id, { status: 'finished' })
    else await updateDuelRoom(room.id, { current_question: room.current_question + 1 })
  }

  useEffect(() => {
    if (seconds === 0 && isHost && room?.status === 'live') void advance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, isHost, room?.status])

  useEffect(() => {
    if (room && room.status !== 'finished') countedRooms.current.delete(room.id)
  }, [room?.id, room?.status])

  useEffect(() => {
    if (room?.status !== 'finished' || !user || !onDuelFinished || players.length === 0) return
    if (countedRooms.current.has(room.id)) return
    countedRooms.current.add(room.id)
    const best = [...players].sort((a, b) => b.score - a.score)[0]
    onDuelFinished(best?.user_id === user.id)
  }, [room?.status, room?.id, players, user, onDuelFinished])

  useEffect(() => {
    if (!room) return
    const link = `${window.location.origin}${window.location.pathname}?salon=${room.code}`
    void QRCode.toDataURL(link, { width: 240, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''))
  }, [room?.code])

  useEffect(() => () => { scannerRef.current?.stop() }, [])

  useEffect(() => {
    if (!initialJoinCode || !user || room) return
    void joinRoom(initialJoinCode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialJoinCode, user])

  async function createRoom() {
    if (!user || busy) return
    setBusy(true)
    setMessage('')
    const created = await createDuelRoom(user, progress.pseudo || 'Élève', config)
    setBusy(false)
    if (!created) return setMessage('Impossible de créer le salon. Réessaie.')
    setRoom(created)
    setView('room')
  }

  async function joinRoom(rawCode?: string) {
    const code = (rawCode ?? joinCode).trim().toUpperCase()
    if (!user || busy || code.length < 5) return
    setBusy(true)
    setMessage('')
    const found = await fetchDuelRoom(code)
    if (!found) {
      setBusy(false)
      return setMessage('Aucun salon trouvé avec ce code. Vérifie et réessaie.')
    }
    const result = await joinDuelRoom(found, user, progress.pseudo || 'Élève')
    setBusy(false)
    if (result.error) return setMessage(result.error)
    setRoom(found)
    setView('room')
    window.history.replaceState({}, '', window.location.pathname)
  }

  async function startScan() {
    setScanMessage('')
    if (!videoRef.current) return
    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser')
      const reader = new BrowserQRCodeReader()
      const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
        if (!result) return
        const code = parseDuelText(result.getText())
        controls.stop()
        scannerRef.current = null
        setScanning(false)
        if (code.length === 5) {
          setJoinCode(code)
          void joinRoom(code)
        } else {
          setScanMessage(`Ce QR code ne contient pas de salon ${site.appName}.`)
        }
      })
      scannerRef.current = controls
      setScanning(true)
    } catch {
      setScanMessage('Caméra indisponible. Autorise l’accès ou entre le code à la main.')
    }
  }

  function stopScan() {
    scannerRef.current?.stop()
    scannerRef.current = null
    setScanning(false)
  }

  async function answer(index: number) {
    if (!room || !user || room.status !== 'live' || !current) return
    if (answers[current.id] !== undefined) return
    const next = { ...answers, [current.id]: index }
    setAnswers(next)
    const score = questions.reduce((total, q) => total + (next[q.id] === q.correct ? 100 : 0), 0)
    await updateDuelPlayer(room.id, user.id, { answers: next, score })
  }

  async function start() {
    if (!room) return
    await updateDuelRoom(room.id, { status: 'live', current_question: 1 })
  }

  async function leave() {
    if (room && user) await leaveDuelRoom(room.id, user.id)
    setRoom(null)
    setPlayers([])
    setAnswers({})
    setView('menu')
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Duels entre potes</h1>
          <p className="mt-1 text-slate-500">Crée un salon, partage le code et affronte tes amis en direct.</p>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 text-sm text-indigo-900">
          Pour créer ou rejoindre un salon, connecte-toi d’abord dans l’onglet <strong>Classement</strong>.
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-slate-900 sm:text-3xl"><Swords size={28} className="text-indigo-600" /> Duels entre potes</h1>
          <p className="mt-1 text-slate-500">Jusqu’à 8 joueurs, thèmes au choix, questions en direct. Partage le code à tes potes.</p>
        </div>

        {message && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{message}</p>}

        {view === 'menu' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <button onClick={() => setView('create')} className="group rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-7 text-left text-white shadow-soft transition hover:-translate-y-1">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20"><Plus size={24} /></span>
              <h2 className="mt-5 text-xl font-black">Créer un salon</h2>
              <p className="mt-2 text-sm text-indigo-100">Choisis les thèmes, les chapitres, le nombre de questions et la difficulté.</p>
            </button>
            <button onClick={() => setView('join')} className="group rounded-3xl bg-white p-7 text-left shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-1">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><LogIn size={24} /></span>
              <h2 className="mt-5 text-xl font-black text-slate-900">Rejoindre un pote</h2>
              <p className="mt-2 text-sm text-slate-500">Entre le code à 5 lettres que ton pote t’a envoyé.</p>
            </button>
          </div>
        )}

        {view === 'create' && (
          <div className="mx-auto max-w-2xl space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
            <button onClick={() => setView('menu')} className="inline-flex items-center gap-1 text-xs font-bold text-slate-500"><ArrowLeft size={15} /> Retour</button>
            <h2 className="text-xl font-black text-slate-900">Règle ton duel</h2>

            <div>
              <div className="text-sm font-extrabold text-slate-700">Thématique</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Chip active={config.theme === 'all'} onClick={() => setConfig({ ...config, theme: 'all', chapters: [] })}>Toutes</Chip>
                {themes.map((t) => <Chip key={t} active={config.theme === t} onClick={() => setConfig({ ...config, theme: t, chapters: [] })}>{t}</Chip>)}
              </div>
            </div>

            <div>
              <div className="text-sm font-extrabold text-slate-700">Niveau</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Chip active={config.levelId === 'all'} onClick={() => setConfig({ ...config, levelId: 'all', chapters: [] })}>Tous</Chip>
                {levels.map((l) => <Chip key={l.id} active={config.levelId === l.id} onClick={() => setConfig({ ...config, levelId: l.id, chapters: [] })}>{l.icon} {l.name}</Chip>)}
              </div>
            </div>

            <div>
              <div className="text-sm font-extrabold text-slate-700">Chapitres précis <span className="font-medium text-slate-400">(facultatif)</span></div>
              <div className="mt-2 flex max-h-44 flex-wrap gap-2 overflow-y-auto rounded-xl bg-slate-50 p-3">
                {chapters.filter((c) => (config.theme === 'all' || c.theme === config.theme) && (config.levelId === 'all' || c.levelId === config.levelId)).map((c) => (
                  <Chip key={c.id} active={config.chapters.includes(c.id)} onClick={() => setConfig({ ...config, chapters: config.chapters.includes(c.id) ? config.chapters.filter((x) => x !== c.id) : [...config.chapters, c.id] })}>
                    {config.chapters.includes(c.id) ? '✓ ' : ''}{c.title}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <div className="text-sm font-extrabold text-slate-700">Difficulté</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {difficulties.map((d) => <Chip key={d.id} active={config.difficulty === d.id} onClick={() => setConfig({ ...config, difficulty: d.id })}>{d.icon} {d.label}</Chip>)}
                </div>
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-700">Nombre de questions</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[3, 5, 8, 10].map((n) => <Chip key={n} active={config.questionCount === n} onClick={() => setConfig({ ...config, questionCount: n })}>{n} questions</Chip>)}
                </div>
              </div>
            </div>

            <button onClick={() => void createRoom()} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
              <Sparkles size={18} /> Créer le salon et inviter mes potes
            </button>
          </div>
        )}

        {view === 'join' && (
          <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
            <button onClick={() => setView('menu')} className="inline-flex items-center gap-1 text-xs font-bold text-slate-500"><ArrowLeft size={15} /> Retour</button>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><Hash size={26} /></div>
            <h2 className="text-xl font-black text-slate-900">Code du salon</h2>
            <div className="rounded-2xl bg-slate-50 p-4">
              <video ref={videoRef} playsInline muted className={`mx-auto w-full max-w-xs rounded-xl bg-slate-900 ${scanning ? 'block' : 'hidden'}`} />
              {!scanning ? (
                <button onClick={() => void startScan()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700">
                  <Camera size={17} /> Scanner le QR code d’un pote
                </button>
              ) : (
                <button onClick={stopScan} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white"><X size={17} /> Arrêter le scan</button>
              )}
              {scanMessage && <p className="mt-3 text-xs font-semibold text-rose-600">{scanMessage}</p>}
              <p className="mt-3 text-xs text-slate-400">Ou entre le code à 5 caractères ci-dessous.</p>
            </div>
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 5))} placeholder="EX. K7B2M" className="w-full rounded-xl border border-slate-300 px-4 py-4 text-center text-2xl font-black uppercase tracking-[0.3em] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            <button onClick={() => void joinRoom()} disabled={busy || joinCode.length < 5} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 font-bold text-white hover:bg-slate-700 disabled:opacity-40">
              <LogIn size={18} /> Rejoindre le salon
            </button>
          </div>
        )}
      </div>
    )
  }

  const sorted = [...players].sort((a, b) => b.score - a.score)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Salon de duel</h1>
          <p className="mt-1 text-slate-500">
            {room.theme === 'all' ? 'Tous les thèmes' : room.theme} · {room.questionCount} questions · {difficulties.find((d) => d.id === room.difficulty)?.label}
          </p>
        </div>
        <button onClick={() => void leave()} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm ring-1 ring-slate-200"><X size={16} /> Quitter</button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-900 p-5 text-white">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Code à partager</span>
        <span className="font-mono text-3xl font-black tracking-[0.25em]">{room.code}</span>
        <button onClick={() => void navigator.clipboard?.writeText(room.code)} className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"><Copy size={14} /> Copier</button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-slate-300"><Users size={15} /> {players.length}/8 joueurs</span>
      </div>

      {room.status === 'waiting' && qrDataUrl && (
        <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <img src={qrDataUrl} alt="QR code pour rejoindre le salon" className="h-28 w-28 rounded-xl ring-1 ring-slate-200" />
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><QrCode size={19} className="text-indigo-600" /> Scanne pour rejoindre</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">Ton pote ouvre {site.appName}, va dans <strong>Duels → Rejoindre</strong> puis <strong>Scanner le QR code</strong>. Il arrive direct dans ton salon.</p>
            <button onClick={() => void navigator.clipboard?.writeText(`${window.location.origin}${window.location.pathname}?salon=${room.code}`)} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"><Copy size={14} /> Copier le lien d’invitation</button>
          </div>
        </div>
      )}

      {room.status === 'waiting' && (
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="font-extrabold text-slate-900">Dans le salon</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {players.map((p) => (
              <div key={p.user_id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-black text-white">{p.pseudo.slice(0, 1).toUpperCase()}</span>
                <span className="flex-1 truncate font-bold text-slate-800">{p.pseudo} {p.user_id === room.host_id && <Crown size={14} className="inline text-amber-500" />}</span>
                {p.user_id === user.id ? <span className="text-xs font-bold text-indigo-600">(toi)</span> : <ReportButton userId={p.user_id} pseudo={p.pseudo} compact />}
              </div>
            ))}
          </div>
          {isHost ? (
            <button onClick={() => void start()} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 font-bold text-white hover:bg-indigo-700"><Play size={18} /> Lancer le duel</button>
          ) : (
            <p className="mt-6 rounded-xl bg-amber-50 p-4 text-center text-sm font-semibold text-amber-800">En attente que l’hôte lance le duel…</p>
          )}
        </div>
      )}

      {room.status === 'live' && current && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <span className="inline-flex items-center gap-1.5 text-sm font-black text-slate-800"><Clock size={17} className={seconds <= 5 ? 'text-rose-500' : 'text-indigo-600'} /> {seconds}s</span>
            <span className="text-sm font-bold text-slate-500">Question {room.current_question} / {room.questionCount}</span>
            <div className="h-2 min-w-[120px] flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${(room.current_question / room.questionCount) * 100}%` }} /></div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
              <div className="text-xs font-black uppercase tracking-wide text-indigo-500">{current.theme}</div>
              <h2 className="mt-2 text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">{current.question}</h2>
              <div className="mt-5 grid gap-2">
                {current.choices.map((choice, i) => {
                  const chosen = answers[current.id]
                  const answered = chosen !== undefined
                  return (
                    <button key={i} onClick={() => void answer(i)} disabled={answered} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left font-semibold transition ${answered ? (i === current.correct ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : i === chosen ? 'border-rose-300 bg-rose-50 text-rose-800' : 'border-slate-200 text-slate-400') : 'border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'}`}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-black">{String.fromCharCode(65 + i)}</span>
                      <span className="flex-1">{choice}</span>
                      {answered && i === current.correct && <Check size={16} />}
                      {answered && i === chosen && i !== current.correct && <X size={16} />}
                    </button>
                  )
                })}
              </div>
              {answers[current.id] !== undefined && <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm leading-relaxed text-indigo-900">{current.explanation}</p>}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
                <h3 className="font-extrabold text-slate-900">Score en direct</h3>
                <div className="mt-3 space-y-2">
                  {sorted.map((p, i) => (
                    <div key={p.user_id} className={`flex items-center gap-2 rounded-xl px-3 py-2 ${p.user_id === user.id ? 'bg-indigo-50' : 'bg-slate-50'}`}>
                      <span className="w-5 text-center text-xs font-black text-slate-400">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold text-slate-800">{p.pseudo} {p.user_id === user.id && <span className="text-indigo-600">(toi)</span>}</span>
                      <span className="font-mono font-black text-slate-900">{p.score}</span>
                    </div>
                  ))}
                </div>
              </div>
              {isHost && (
                <button onClick={() => void advance()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-bold text-white hover:bg-slate-700">
                  {room.current_question >= room.questionCount ? <Trophy size={17} /> : <SkipForward size={17} />}
                  {room.current_question >= room.questionCount ? 'Voir les résultats' : 'Question suivante'}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {room.status === 'finished' && (
        <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
          <div className="text-5xl">🏆</div>
          <h2 className="mt-3 text-2xl font-black text-slate-900">Duel terminé !</h2>
          <div className="mt-6 space-y-2">
            {sorted.map((p, i) => (
              <div key={p.user_id} className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${p.user_id === user.id ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'bg-slate-50'}`}>
                <span className="w-8 text-xl">{['🥇', '🥈', '🥉'][i] ?? i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-left font-bold text-slate-800">{p.pseudo} {p.user_id === user.id && <span className="text-xs text-indigo-600">(toi)</span>}</span>
                <span className="font-mono text-lg font-black text-slate-900">{p.score}</span>
              </div>
            ))}
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button onClick={() => void leave()} className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white hover:bg-slate-700">Retour aux duels</button>
            {isHost && <button onClick={() => void updateDuelRoom(room.id, { status: 'waiting', current_question: 0 })} className="rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white hover:bg-indigo-700">Rejouer</button>}
          </div>
        </div>
      )}
    </div>
  )
}
