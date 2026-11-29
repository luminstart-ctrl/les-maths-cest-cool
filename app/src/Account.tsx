import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { AtSign, BadgeCheck, KeyRound, LogOut, Phone, Save, ShieldCheck, Sparkles, Trash2, UserRound } from 'lucide-react'
import { deleteAccount, fetchProfile, isCreator, supabase, updateEmail, updatePassword, updateProfile } from './supabase'
import type { ProfileUpdate } from './supabase'
import type { AchievementState } from './achievements'
import type { Progress } from './types'

type Props = {
  user: User | null
  progress: Progress
  states: AchievementState[]
  onGoSuccess: () => void
  onPseudoChange: (pseudo: string) => void
  onSignOut: () => void
  onAccountDeleted: () => void
}

type FieldProps = {
  icon: React.ReactNode
  label: string
  value: string
  placeholder: string
  type?: string
  hint?: string
  busy: boolean
  onSave: (value: string) => Promise<void>
}

function EditableField({ icon, label, value, placeholder, type = 'text', hint, busy, onSave }: FieldProps) {
  const [draft, setDraft] = useState(value)
  const [message, setMessage] = useState('')
  useEffect(() => setDraft(value), [value])

  async function save() {
    if (draft.trim() === value || busy) return
    setMessage('')
    await onSave(draft.trim())
    setMessage('Enregistré ✅')
  }

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <label className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
        {icon} {label}
      </label>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type={type}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          onClick={() => void save()}
          disabled={busy || draft.trim() === value}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          <Save size={16} /> Modifier
        </button>
      </div>
      {hint && <p className="mt-2 text-xs leading-relaxed text-slate-400">{hint}</p>}
      {message && <p className="mt-2 text-xs font-bold text-emerald-600">{message}</p>}
    </div>
  )
}

export default function Account({ user, progress, states, onGoSuccess, onPseudoChange, onSignOut, onAccountDeleted }: Props) {
  const [profile, setProfile] = useState<ProfileUpdate | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!user) return
    void fetchProfile(user.id).then(setProfile)
  }, [user])

  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Mon compte</h1>
          <p className="mt-1 text-slate-500">Ton espace personnel pour gérer tes infos et ton profil.</p>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 text-sm text-indigo-900">
          Tu n’es pas connecté. Va dans l’onglet <strong>Classement</strong> pour créer un compte gratuit ou te connecter.
        </div>
      </div>
    )
  }

  const creator = isCreator(user.email)
  const email = user.email ?? ''
  const pseudo = profile?.pseudo ?? progress.pseudo ?? 'Élève'
  const phone = profile?.phone ?? ''

  async function savePseudo(value: string) {
    setBusy(true)
    const result = await updateProfile(user!.id, { pseudo: value })
    setBusy(false)
    if (result.error) setError(result.error)
    else {
      setError('')
      setProfile((p) => ({ ...p, pseudo: value }))
      onPseudoChange(value)
    }
  }

  async function savePhone(value: string) {
    setBusy(true)
    const result = await updateProfile(user!.id, { phone: value })
    setBusy(false)
    if (result.error) setError(result.error)
    else {
      setError('')
      setProfile((p) => ({ ...p, phone: value }))
    }
  }

  async function saveEmail(value: string) {
    setBusy(true)
    const result = await updateEmail(value)
    setBusy(false)
    setError(result.error ?? '')
  }

  async function savePassword(value: string) {
    setBusy(true)
    const result = await updatePassword(value)
    setBusy(false)
    setError(result.error ?? '')
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    onSignOut()
  }

  async function removeAccount() {
    if (deleteConfirm.trim().toUpperCase() !== 'SUPPRIMER' || deleting) return
    setDeleting(true)
    setDeleteError('')
    const result = await deleteAccount()
    setDeleting(false)
    if (result.error) {
      setDeleteError(`Suppression impossible : ${result.error}`)
      return
    }
    onAccountDeleted()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Mon compte</h1>
        <p className="mt-1 text-slate-500">Gère ton profil, ton adresse mail et ton mot de passe.</p>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-6 text-white shadow-soft sm:p-8">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-black ring-2 ring-white/30">
            {pseudo.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black">{pseudo}</h2>
              {creator && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-black text-amber-950">
                  <Sparkles size={12} /> Créateur de l’appli
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-indigo-100">{email}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-100">
              <ShieldCheck size={14} /> Compte gratuit · scores synchronisés
            </p>
          </div>
          <button onClick={() => void signOut()} className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-sm font-bold ring-1 ring-white/30 hover:bg-white/30">
            <LogOut size={16} /> Déconnexion
          </button>
        </div>
      </div>

      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        <EditableField
          icon={<UserRound size={17} />}
          label="Nom affiché / pseudo"
          value={pseudo}
          placeholder="Ton pseudo"
          busy={busy}
          onSave={savePseudo}
          hint="C’est ce nom que voient tes potes dans le classement et les duels."
        />
        <EditableField
          icon={<Phone size={17} />}
          label="Numéro de téléphone"
          value={phone}
          placeholder="06 00 00 00 00"
          busy={busy}
          onSave={savePhone}
          hint="Optionnel, jamais affiché. La connexion par SMS n’est pas activée : ce numéro sert seulement à te joindre."
        />
        <EditableField
          icon={<AtSign size={17} />}
          label="Adresse email"
          value={email}
          placeholder="toi@exemple.fr"
          type="email"
          busy={busy}
          onSave={saveEmail}
          hint="Un lien de confirmation sera envoyé à la nouvelle adresse avant qu’elle soit active."
        />
        <EditableField
          icon={<KeyRound size={17} />}
          label="Mot de passe"
          value=""
          placeholder="6 caractères minimum"
          type="password"
          busy={busy}
          onSave={savePassword}
          hint="Laisse vide pour ne rien changer. Le mot de passe n’est jamais affiché."
        />
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><BadgeCheck size={18} className="text-indigo-600" /> Tes succès</h2>
          <button onClick={onGoSuccess} className="text-sm font-bold text-indigo-600 hover:text-indigo-800">Voir la collection →</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {states.filter((b) => b.unlocked).map((badge) => (
            <span key={badge.id} className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
              {badge.icon} {badge.name}
            </span>
          ))}
          {states.every((b) => !b.unlocked) && <span className="text-sm text-slate-400">Aucun succès pour l’instant — commence un cours ou un QCM !</span>}
        </div>
      </div>

      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-extrabold text-rose-900"><Trash2 size={18} /> Supprimer mon compte</h2>
            <p className="mt-1 text-sm leading-relaxed text-rose-800">
              Tu peux supprimer ton compte et tes données toi-même, sans écrire à l’éditeur. Cette action est définitive : profil, classement, duels et progression en ligne seront effacés. Les données gardées sur cet appareil seront aussi supprimées.
            </p>
          </div>
          <button
            onClick={() => { setDeleteOpen((v) => !v); setDeleteError(''); setDeleteConfirm('') }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 size={16} /> Supprimer mon compte
          </button>
        </div>

        {deleteOpen && (
          <div className="mt-4 rounded-xl bg-white p-4 ring-1 ring-rose-200">
            <p className="text-sm font-bold text-rose-900">Vraiment sûr ? Il n’y a pas de retour en arrière.</p>
            <label className="mt-3 block text-xs font-semibold text-slate-600" htmlFor="delete-confirm">
              Écris <strong className="text-rose-700">SUPPRIMER</strong> pour confirmer :
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="delete-confirm"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="SUPPRIMER"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 font-semibold uppercase outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
              <button
                onClick={() => void removeAccount()}
                disabled={deleting || deleteConfirm.trim().toUpperCase() !== 'SUPPRIMER'}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 font-bold text-white hover:bg-rose-700 disabled:opacity-40"
              >
                <Trash2 size={16} /> {deleting ? 'Suppression…' : 'Supprimer définitivement'}
              </button>
            </div>
            {deleteError && <p className="mt-3 text-sm font-semibold text-rose-700">{deleteError}</p>}
            <p className="mt-3 text-xs text-slate-400">Compte concerné : {email}</p>
          </div>
        )}
      </div>
    </div>
  )
}
