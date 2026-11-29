import { createClient, type User } from '@supabase/supabase-js'
import type { LevelId } from './data'
import type { Progress } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const creatorEmail = import.meta.env.VITE_CREATOR_EMAIL as string | undefined

export function isCreator(email?: string | null) {
  return !!creatorEmail && !!email && email.toLowerCase() === creatorEmail.toLowerCase()
}

function isValidUrl(value?: string) {
  if (!value) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

// Supabase accepte deux types de clés publiques côté navigateur :
// - les nouvelles publishable keys : sb_publishable_... (environ 40-50 caractères)
// - les anciennes clés anon JWT : eyJ... (150+ caractères)
function isValidPublicKey(value?: string) {
  if (!value) return false
  return value.startsWith('sb_publishable_') ? value.length > 30 : value.startsWith('eyJ') && value.length > 80
}

const configured = isValidUrl(url) && isValidPublicKey(anonKey)

export const supabase =
  configured && url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null

export const onlineEnabled = supabase !== null
export const configProblem = (!!url || !!anonKey) && !configured

export type LeaderboardRow = {
  user_id: string
  pseudo: string
  best_seconde: number
  best_premiere: number
  best_terminale: number
  best_expertes: number
  chapters_done: number
  exercises_done: number
  generated: number
  is_creator: boolean
  updated_at: string
}

function rowFromProgress(user: User, pseudo: string, progress: Progress) {
  const cleanPseudo = (pseudo || progress.pseudo || 'Élève').trim().slice(0, 24) || 'Élève'
  return {
    user_id: user.id,
    pseudo: cleanPseudo,
    best_seconde: progress.bestScores.seconde ?? 0,
    best_premiere: progress.bestScores.premiere ?? 0,
    best_terminale: progress.bestScores.terminale ?? 0,
    best_expertes: progress.bestScores.expertes ?? 0,
    chapters_done: progress.doneChapters.length,
    exercises_done: progress.doneExercises.length,
    generated: progress.generated,
    is_creator: isCreator(user.email),
  }
}

export async function syncProgress(user: User, pseudo: string, progress: Progress) {
  if (!supabase) return
  const row = rowFromProgress(user, pseudo, progress)
  const profile = { id: user.id, pseudo: row.pseudo }
  await supabase.from('profiles').upsert(profile, { onConflict: 'id' })
  await supabase.from('leaderboard').upsert(row, { onConflict: 'user_id' })
}

export async function fetchLeaderboard(): Promise<LeaderboardRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(200)
  if (error) {
    console.error('Lecture du classement :', error.message)
    return []
  }
  return (data ?? []) as LeaderboardRow[]
}

export async function fetchPseudo(userId: string): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.from('profiles').select('pseudo').eq('id', userId).maybeSingle()
  return (data?.pseudo as string | undefined) ?? null
}

export function subscribeLeaderboard(onChange: () => void): () => void {
  if (!supabase) return () => {}
  const channel = supabase
    .channel('mathlycee-leaderboard')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'leaderboard' }, onChange)
    .subscribe()
  return () => {
    void supabase.removeChannel(channel)
  }
}

// ----------------------------- COMPTE -----------------------------

export type ProfileUpdate = { pseudo?: string; phone?: string }

export async function updateProfile(userId: string, update: ProfileUpdate) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.from('profiles').upsert({ id: userId, ...update }, { onConflict: 'id' })
  if (!error) {
    await supabase.from('leaderboard').update({ pseudo: update.pseudo }).eq('user_id', userId)
  }
  return { error: error?.message }
}

export async function updateEmail(email: string) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.auth.updateUser({ email: email.trim() })
  return { error: error?.message }
}

export async function updatePassword(password: string) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.auth.updateUser({ password })
  return { error: error?.message }
}

export async function fetchProfile(userId: string): Promise<ProfileUpdate | null> {
  if (!supabase) return null
  const { data } = await supabase.from('profiles').select('pseudo, phone').eq('id', userId).maybeSingle()
  return (data as ProfileUpdate | null) ?? null
}

// La suppression est faite par une fonction SQL sécurisée : elle efface le compte
// et toutes ses données liées, et seulement celui de l'utilisateur connecté.
export async function deleteAccount() {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.rpc('delete_own_account')
  if (error) return { error: error.message }
  await supabase.auth.signOut()
  return {}
}

// --------------------------- MODÉRATION ---------------------------

export type ReportRow = {
  id: string
  reporter_id: string
  reported_id: string
  reason: string
  status: 'open' | 'resolved' | 'ignored'
  created_at: string
}

export type BannedRow = {
  user_id: string
  reason: string
  banned_by: string | null
  created_at: string
}

export type MaintenanceState = { enabled: boolean; message: string }

export type ModStats = { members: number; reports: number; bans: number }

export async function reportUser(reportedId: string, reason: string) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.rpc('report_user', { target: reportedId, reason: reason.trim() })
  return { error: error?.message }
}

export async function fetchReports(): Promise<ReportRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(200)
  if (error) console.error('Lecture des signalements :', error.message)
  return (data ?? []) as ReportRow[]
}

export async function fetchBanned(): Promise<BannedRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase.from('banned_users').select('*').order('created_at', { ascending: false })
  if (error) console.error('Lecture des bans :', error.message)
  return (data ?? []) as BannedRow[]
}

export async function fetchBan(userId: string): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.from('banned_users').select('reason').eq('user_id', userId).maybeSingle()
  return data ? data.reason || 'Ton compte a été suspendu par l’éditeur de l’application.' : null
}

export async function banUser(target: string, reason: string) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.rpc('ban_user', { target, reason: reason.trim() })
  return { error: error?.message }
}

export async function unbanUser(target: string) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.rpc('unban_user', { target })
  return { error: error?.message }
}

export async function resolveReport(id: string, status: 'resolved' | 'ignored') {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.rpc('resolve_report', { report_id: id, next_status: status })
  return { error: error?.message }
}

export async function fetchMaintenance(): Promise<MaintenanceState> {
  const empty: MaintenanceState = { enabled: false, message: '' }
  if (!supabase) return empty
  const { data } = await supabase.from('app_settings').select('value').eq('key', 'maintenance').maybeSingle()
  const value = data?.value as { enabled?: boolean; message?: string } | undefined
  return { enabled: !!value?.enabled, message: value?.message ?? '' }
}

export async function setMaintenance(state: MaintenanceState) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const { error } = await supabase.rpc('set_maintenance', {
    enabled: state.enabled,
    message: state.message.trim(),
  })
  return { error: error?.message }
}

export async function fetchModStats(): Promise<ModStats> {
  if (!supabase) return { members: 0, reports: 0, bans: 0 }
  const [members, reports, bans] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('reports').select('id', { count: 'exact', head: true }),
    supabase.from('banned_users').select('user_id', { count: 'exact', head: true }),
  ])
  return {
    members: members.count ?? 0,
    reports: reports.count ?? 0,
    bans: bans.count ?? 0,
  }
}

export function subscribeModeration(onChange: () => void, onReport?: (report: ReportRow) => void, channelName = 'moderation-live') {
  if (!supabase) return () => {}
  const channel = supabase
    .channel(channelName)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reports' }, (payload) => {
      onReport?.(payload.new as ReportRow)
      onChange()
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'reports' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'banned_users' }, onChange)
    .subscribe()
  return () => {
    void supabase.removeChannel(channel)
  }
}

export function subscribeMaintenance(onChange: () => void) {
  if (!supabase) return () => {}
  const channel = supabase
    .channel('maintenance-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, onChange)
    .subscribe()
  return () => {
    void supabase.removeChannel(channel)
  }
}

export function subscribeOwnBan(userId: string, onChange: () => void) {
  if (!supabase) return () => {}
  const channel = supabase
    .channel(`ban-${userId}`)
    .on('postgres_changes', {
      event: '*', schema: 'public', table: 'banned_users', filter: `user_id=eq.${userId}`,
    }, onChange)
    .subscribe()
  return () => {
    void supabase.removeChannel(channel)
  }
}

// ----------------------------- DUELS -----------------------------

export type Difficulty = 'mixte' | 'facile' | 'moyen' | 'difficile'
export type DuelStatus = 'waiting' | 'live' | 'finished'

export type DuelConfig = {
  theme: string
  levelId: LevelId | 'all'
  chapters: string[]
  questionCount: number
  difficulty: Difficulty
}

export type DuelRoom = DuelConfig & {
  id: string
  code: string
  host_id: string
  status: DuelStatus
  current_question: number
  created_at: string
}

export type DuelPlayer = {
  room_id: string
  user_id: string
  pseudo: string
  score: number
  answers: Record<string, number>
  joined_at: string
}

function randomCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 5 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')
}

function roomFromRow(row: Record<string, unknown> | null): DuelRoom | null {
  if (!row) return null
  return {
    ...(row as unknown as DuelRoom),
    levelId: row.level_id as LevelId | 'all',
    questionCount: row.question_count as number,
  }
}

export async function createDuelRoom(user: User, pseudo: string, config: DuelConfig): Promise<DuelRoom | null> {
  if (!supabase) return null
  const code = randomCode()
  await supabase.from('profiles').upsert({ id: user.id, pseudo }, { onConflict: 'id' })
  const { data, error } = await supabase
    .from('rooms')
    .insert({
      code,
      host_id: user.id,
      theme: config.theme,
      level_id: config.levelId,
      chapters: config.chapters,
      question_count: config.questionCount,
      difficulty: config.difficulty,
      status: 'waiting',
      current_question: 0,
    })
    .select('*')
    .maybeSingle()
  if (error || !data) {
    console.error('Création du salon :', error?.message)
    return null
  }
  await supabase.from('room_players').insert({ room_id: data.id, user_id: user.id, pseudo, score: 0, answers: {} })
  return roomFromRow(data as Record<string, unknown>)
}

export async function fetchDuelRoom(code: string): Promise<DuelRoom | null> {
  if (!supabase) return null
  const { data } = await supabase.from('rooms').select('*').eq('code', code.trim().toUpperCase()).maybeSingle()
  return roomFromRow(data as Record<string, unknown> | null)
}

export async function fetchDuelPlayers(roomId: string): Promise<DuelPlayer[]> {
  if (!supabase) return []
  const { data } = await supabase.from('room_players').select('*').eq('room_id', roomId).order('joined_at')
  return (data ?? []) as DuelPlayer[]
}

export async function joinDuelRoom(room: DuelRoom, user: User, pseudo: string) {
  if (!supabase) return { error: 'Connexion indisponible' }
  const players = await fetchDuelPlayers(room.id)
  if (players.length >= 8) return { error: 'Le salon est plein (8 joueurs maximum).' }
  if (players.some((p) => p.user_id === user.id)) return {}
  await supabase.from('profiles').upsert({ id: user.id, pseudo }, { onConflict: 'id' })
  const { error } = await supabase
    .from('room_players')
    .insert({ room_id: room.id, user_id: user.id, pseudo, score: 0, answers: {} })
  return { error: error?.message }
}

export async function updateDuelRoom(roomId: string, patch: Partial<Pick<DuelRoom, 'status' | 'current_question'>>) {
  if (!supabase) return
  await supabase.from('rooms').update(patch).eq('id', roomId)
}

export async function updateDuelPlayer(roomId: string, userId: string, patch: { score?: number; answers?: Record<string, number> }) {
  if (!supabase) return
  await supabase.from('room_players').update(patch).eq('room_id', roomId).eq('user_id', userId)
}

export async function leaveDuelRoom(roomId: string, userId: string) {
  if (!supabase) return
  await supabase.from('room_players').delete().eq('room_id', roomId).eq('user_id', userId)
}

export function subscribeDuelRoom(roomId: string, onRoom: () => void, onPlayers: () => void): () => void {
  if (!supabase) return () => {}
  const channel = supabase
    .channel(`duel-${roomId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, onRoom)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${roomId}` }, onPlayers)
    .subscribe()
  return () => {
    void supabase.removeChannel(channel)
  }
}
