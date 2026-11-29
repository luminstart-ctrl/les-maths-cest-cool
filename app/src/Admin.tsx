import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import {
  Ban, Bell, Check, Flag, Power, RefreshCw, ShieldAlert, Users, X,
} from 'lucide-react'
import {
  banUser, fetchBanned, fetchModStats, fetchReports, resolveReport, setMaintenance,
  subscribeModeration, supabase, unbanUser,
} from './supabase'
import type { BannedRow, MaintenanceState, ModStats, ReportRow } from './supabase'

type Props = {
  user: User
  maintenance: MaintenanceState
  onMaintenanceChange: (state: MaintenanceState) => void
}

const emptyStats: ModStats = { members: 0, reports: 0, bans: 0 }

function dateOf(value: string) {
  return new Date(value).toLocaleString('fr-FR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export default function Admin({ user, maintenance, onMaintenanceChange }: Props) {
  const [reports, setReports] = useState<ReportRow[]>([])
  const [bans, setBans] = useState<BannedRow[]>([])
  const [pseudos, setPseudos] = useState<Record<string, string>>({})
  const [stats, setStats] = useState<ModStats>(emptyStats)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [draft, setDraft] = useState(maintenance)
  const [incoming, setIncoming] = useState<ReportRow | null>(null)
  const [notifyOn, setNotifyOn] = useState(false)
  const notifyRef = useRef(false)

  useEffect(() => { notifyRef.current = notifyOn }, [notifyOn])
  useEffect(() => setDraft(maintenance), [maintenance])

  const refresh = useCallback(async () => {
    const [nextReports, nextBans, nextStats] = await Promise.all([
      fetchReports(), fetchBanned(), fetchModStats(),
    ])
    setReports(nextReports)
    setBans(nextBans)
    setStats(nextStats)
    if (supabase) {
      const { data } = await supabase.from('profiles').select('id, pseudo')
      const map: Record<string, string> = {}
      for (const row of data ?? []) map[row.id as string] = row.pseudo as string
      setPseudos(map)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const unsubscribe = subscribeModeration(() => void refresh(), (report) => {
      setIncoming(report)
      if (notifyRef.current && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification('Nouveau signalement sur Les maths c’est cool', {
            body: `Pseudo signalé : ${report.reason.slice(0, 120)}`,
          })
        } catch { /* notifications bloquées par le navigateur */ }
      }
    })
    return unsubscribe
  }, [refresh])

  useEffect(() => {
    if (!incoming) return
    const timer = setTimeout(() => setIncoming(null), 8000)
    return () => clearTimeout(timer)
  }, [incoming])

  const pseudoOf = (id: string) => pseudos[id] ?? id.slice(0, 8)
  const openReports = reports.filter((r) => r.status === 'open')

  async function enableNotifications() {
    if (typeof Notification === 'undefined') {
      setError('Ce navigateur ne gère pas les notifications.')
      return
    }
    const permission = await Notification.requestPermission()
    if (permission === 'granted') {
      setNotifyOn(true)
      setNotice('Notifications activées : tu seras prévenu à chaque nouveau signalement.')
      setError('')
    } else setError('Notifications refusées par le navigateur. La console affiche quand même les signalements.')
  }

  async function ban(report: ReportRow) {
    setBusy(report.id)
    setError('')
    const result = await banUser(report.reported_id, `Signalement : ${report.reason}`)
    if (result.error) setError(result.error)
    else {
      await resolveReport(report.id, 'resolved')
      setNotice(`${pseudoOf(report.reported_id)} a été banni. Ce n’est pas une IA qui a décidé : c’est toi.`)
      await refresh()
    }
    setBusy('')
  }

  async function resolve(report: ReportRow, status: 'resolved' | 'ignored') {
    setBusy(report.id)
    const result = await resolveReport(report.id, status)
    if (result.error) setError(result.error)
    else {
      setNotice(status === 'ignored' ? 'Signalement ignoré.' : 'Signalement marqué comme traité.')
      await refresh()
    }
    setBusy('')
  }

  async function unban(id: string) {
    setBusy(id)
    const result = await unbanUser(id)
    if (result.error) setError(result.error)
    else {
      setNotice(`${pseudoOf(id)} peut de nouveau utiliser l’application.`)
      await refresh()
    }
    setBusy('')
  }

  async function saveMaintenance() {
    setBusy('maintenance')
    setError('')
    const result = await setMaintenance(draft)
    if (result.error) setError(result.error)
    else {
      onMaintenanceChange(draft)
      setNotice(draft.enabled ? 'Application éteinte pour tout le monde sauf toi.' : 'Application remise en service.')
    }
    setBusy('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-slate-900 sm:text-3xl"><ShieldAlert size={28} className="text-rose-600" /> Console créateur</h1>
          <p className="mt-1 text-slate-500">Onglet réservé à {user.email}. Rien n’est banni automatiquement : toutes les décisions viennent de toi.</p>
        </div>
        <button onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50">
          <RefreshCw size={15} /> Actualiser
        </button>
      </div>

      {notice && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</p>}
      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}

      {incoming && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-rose-600 p-4 text-white shadow-soft">
          <Bell size={20} />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-black">Nouveau signalement reçu</div>
            <div className="truncate text-sm text-rose-50">{incoming.reason}</div>
          </div>
          <button onClick={() => setIncoming(null)} className="rounded-lg p-1 hover:bg-white/20" aria-label="Fermer"><X size={18} /></button>
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500"><Users size={16} /> Membres</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{stats.members}</div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500"><Flag size={16} /> Signalements à traiter</div>
          <div className="mt-1 text-3xl font-black text-rose-600">{openReports.length}</div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500"><Ban size={16} /> Comptes bannis</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{bans.length}</div>
        </div>
      </section>

      <section className="rounded-2xl bg-indigo-50 p-5 ring-1 ring-indigo-200">
        <h2 className="flex items-center gap-2 font-extrabold text-indigo-900"><Bell size={18} /> Être prévenu</h2>
        <p className="mt-1 text-sm leading-relaxed text-indigo-800">
          Active les notifications du navigateur : tu recevras une alerte à chaque nouveau signalement tant que l’application est ouverte dans ton navigateur. Laisse cette page affichée sur ton téléphone pour les voir arriver en direct. Une notification même quand tout est fermé demanderait un service de push, qui n’est pas installé pour le moment.
        </p>
        <button onClick={() => void enableNotifications()} disabled={notifyOn} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:bg-emerald-600">
          <Bell size={16} /> {notifyOn ? 'Notifications activées ✅' : 'Activer les notifications'}
        </button>
      </section>

      <section className={`rounded-2xl p-5 ring-1 ${maintenance.enabled ? 'bg-rose-50 ring-rose-200' : 'bg-white ring-slate-100'}`}>
        <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><Power size={18} className={maintenance.enabled ? 'text-rose-600' : 'text-slate-500'} /> Arrêt d’urgence de l’application</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Coupe l’accès à l’application pour tout le monde sauf toi, depuis n’importe quel appareil. Utile en cas de problème grave. Toi seul peux la remettre en route.
        </p>
        <label className="mt-4 flex items-center gap-3 text-sm font-bold text-slate-800">
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
            className="h-5 w-5 accent-rose-600"
          />
          Mode arrêt activé
        </label>
        <label className="mt-3 block text-sm font-bold text-slate-700" htmlFor="maintenance-message">
          Message affiché aux joueurs
          <textarea
            id="maintenance-message"
            value={draft.message}
            onChange={(e) => setDraft((d) => ({ ...d, message: e.target.value }))}
            rows={2}
            maxLength={300}
            placeholder="L’application revient vite, merci de patienter."
            className="mt-1 w-full resize-none rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <button
          onClick={() => void saveMaintenance()}
          disabled={busy === 'maintenance'}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          <Check size={16} /> {busy === 'maintenance' ? 'Enregistrement…' : 'Enregistrer ce réglage'}
        </button>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:p-6">
        <h2 className="font-extrabold text-slate-900">Signalements <span className="text-sm font-medium text-slate-400">({openReports.length} à traiter)</span></h2>
        {reports.length === 0 ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Aucun signalement pour le moment. Aucun pseudo n’est banni sans ton accord.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {reports.map((report) => (
              <div key={report.id} className={`rounded-xl border p-4 ${report.status === 'open' ? 'border-rose-200 bg-rose-50/60' : 'border-slate-100 bg-slate-50'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-slate-900">{pseudoOf(report.reported_id)}</div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${report.status === 'open' ? 'bg-rose-600 text-white' : report.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                    {report.status === 'open' ? 'À traiter' : report.status === 'resolved' ? 'Traité' : 'Ignoré'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">Motif : {report.reason}</p>
                <p className="mt-1 text-xs text-slate-400">Signalé par {pseudoOf(report.reporter_id)} · {dateOf(report.created_at)}</p>
                {report.status === 'open' ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => void ban(report)} disabled={busy === report.id} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"><Ban size={14} /> Bannir ce compte</button>
                    <button onClick={() => void resolve(report, 'resolved')} disabled={busy === report.id} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50 disabled:opacity-50"><Check size={14} /> Garder le pseudo</button>
                    <button onClick={() => void resolve(report, 'ignored')} disabled={busy === report.id} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-500 ring-1 ring-slate-200 hover:bg-slate-100 disabled:opacity-50">Ignorer</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:p-6">
        <h2 className="font-extrabold text-slate-900">Comptes bannis <span className="text-sm font-medium text-slate-400">({bans.length})</span></h2>
        {bans.length === 0 ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Personne n’est banni.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {bans.map((entry) => (
              <div key={entry.user_id} className="flex flex-wrap items-center gap-3 rounded-xl bg-rose-50 p-3 ring-1 ring-rose-100">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-extrabold text-slate-900">{pseudoOf(entry.user_id)}</div>
                  <div className="text-xs text-slate-500">{entry.reason || 'Aucun motif précisé'} · {dateOf(entry.created_at)}</div>
                </div>
                <button onClick={() => void unban(entry.user_id)} disabled={busy === entry.user_id} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50 disabled:opacity-50"><Check size={14} /> Débannir</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
