import { useState } from 'react'
import { Flag, Send, X } from 'lucide-react'
import { reportUser } from './supabase'

type Props = {
  userId: string
  pseudo: string
  compact?: boolean
}

export default function ReportButton({ userId, pseudo, compact = false }: Props) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('Pseudo insultant ou abusif')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function send() {
    if (busy || reason.trim().length < 3) return
    setBusy(true)
    const result = await reportUser(userId, reason)
    setBusy(false)
    if (result.error) setMessage(result.error)
    else {
      setMessage('Signalement envoyé. Le créateur va regarder lui-même.')
      setReason('Pseudo insultant ou abusif')
    }
  }

  return (
    <>
      <button
        onClick={() => { setOpen(true); setMessage('') }}
        title={`Signaler le pseudo « ${pseudo} »`}
        aria-label={`Signaler le pseudo ${pseudo}`}
        className={compact
          ? 'rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600'
          : 'rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600'}
      >
        <Flag size={compact ? 14 : 16} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-black text-slate-900">Signaler un pseudo</h2>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label="Fermer"><X size={18} /></button>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Tu signales le pseudo <strong className="text-slate-800">« {pseudo} »</strong>. Rien n’est banni automatiquement : le créateur décide lui-même après lecture.
            </p>
            <label className="mt-4 block text-sm font-bold text-slate-700" htmlFor="report-reason">
              Pourquoi ?
              <textarea
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                rows={3}
                className="mt-1 w-full resize-none rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            {message && <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-800">{message}</p>}
            <button
              onClick={() => void send()}
              disabled={busy || reason.trim().length < 3}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 font-bold text-white hover:bg-rose-700 disabled:opacity-40"
            >
              <Send size={16} /> {busy ? 'Envoi…' : 'Envoyer le signalement'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
