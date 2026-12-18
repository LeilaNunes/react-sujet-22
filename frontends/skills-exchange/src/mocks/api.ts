// Appels bouchonnés : chaque fonction reproduit un endpoint du backend (même route, mêmes DTO,
// mêmes règles métier, même format d'erreur). Aucun appel réseau : tout est en mémoire.
import { users, type MockUser } from './data'

// ---------- types communs ----------

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (§4.5). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

// ---------- outillage du bouchon ----------

class Failure {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly message: string,
    readonly fields?: Record<string, string>,
  ) {}
}

function fail(status: number, code: string, message: string, fields?: Record<string, string>): never {
  throw new Failure(status, code, message, fields)
}

const notFound = (what: string): never => fail(404, 'NOT_FOUND', `${what} introuvable`)
const forbidden = (message: string): never => fail(403, 'FORBIDDEN', message)
const conflict = (code: string, message: string): never => fail(409, code, message)
const invalid = (field: string, message: string): never =>
  fail(400, 'VALIDATION_ERROR', 'Données invalides', { [field]: message })

/** Délai simulé (200 à 500 ms), copie profonde du résultat, conversion des erreurs au format de l'API. */
async function call<T>(path: string, fn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 300)))
  try {
    const result = fn()
    return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T)
  } catch (e) {
    if (e instanceof Failure) {
      const error: ApiError = {
        timestamp: new Date().toISOString(),
        status: e.status,
        code: e.code,
        message: e.message,
        path,
        ...(e.fields ? { fields: e.fields } : {}),
      }
      throw error
    }
    throw e
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function paginate<T>(all: T[], page = 0, size = 20): Page<T> {
  const safeSize = Math.max(1, Math.min(size, 100))
  const safePage = Math.max(0, page)
  return {
    content: all.slice(safePage * safeSize, safePage * safeSize + safeSize),
    page: safePage,
    size: safeSize,
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeSize),
  }
}

const nowIso = () => new Date().toISOString()
const todayIso = () => toIsoDate(new Date())

function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toIsoDate(d)
}

// ---------- session et utilisateurs ----------

let session: MockUser | null = null

function currentUser(): MockUser {
  if (!session) fail(401, 'UNAUTHORIZED', 'Authentification requise')
  return session as MockUser
}

function requireAdmin(): MockUser {
  const me = currentUser()
  if (me.role !== 'ADMIN') forbidden('Action réservée aux administrateurs')
  return me
}

const isAdmin = (u: MockUser) => u.role === 'ADMIN'

function nameOf(id: string): string {
  return users.find((u) => u.id === id)?.displayName ?? 'Utilisateur supprimé'
}

function summary(id: string): UserSummary {
  return { id, displayName: nameOf(id) }
}

function toUserDto(u: MockUser): UserDto {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role, enabled: u.enabled }
}

/** POST /api/auth/login */
function login(email: string, password: string): Promise<TokenResponse> {
  return call('/api/auth/login', () => {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) fail(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect')
    const u = user as MockUser
    if (!u.enabled) fail(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé')
    session = u
    return { accessToken: `mock-access-${u.id}`, refreshToken: `mock-refresh-${u.id}`, expiresIn: 900, user: toUserDto(u) }
  })
}

/** GET /api/auth/me */
function me(): Promise<UserDto> {
  return call('/api/auth/me', () => toUserDto(currentUser()))
}

function logout(): void {
  session = null
}

/** Uniquement pour la page Connexion : rappel des identifiants de démonstration. */
function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({ email: u.email, password: u.password, displayName: u.displayName, role: u.role, note: u.note }))
}

const authApi = { login, me, logout, demoAccounts }

// Les déclarations ci-dessous peuvent ne pas toutes servir dans chaque application.
void notFound; void forbidden; void conflict; void invalid; void paginate; void nowIso; void todayIso
void addDays; void requireAdmin; void isAdmin; void nameOf; void summary; void uuid

// ======================================================================
// API de l'application
// ======================================================================
import { catalog, pairs, profiles, requests, sessions, type PairRecord, type ProfileRecord, type RequestRecord } from './data'

export interface SkillDto {
  id: string
  name: string
}

export interface OfferDto {
  skillId: string
  name: string
  level: number
}

export interface ProfileDto {
  userId: string
  offers: OfferDto[]
  wants: SkillDto[]
  capacity: number
  activeLearners: number
}

export interface ProfileRequest {
  offers: { skillId: string; level: number }[]
  wants: string[]
  capacity: number
}

export interface SuggestionDto {
  mentorId: string
  mentorName: string
  level: number
  remainingPlaces: number
}

export interface RequestDto {
  id: string
  learnerId: string
  learnerName: string
  mentorId: string
  mentorName: string
  skillId: string
  skillName: string
  message: string | null
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'
  createdAt: string
  decidedAt: string | null
}

export interface SessionDto {
  id: string
  date: string
  durationMinutes: number
  notes: string | null
  authorName: string
}

export interface PairDto {
  id: string
  mentorId: string
  mentorName: string
  learnerId: string
  learnerName: string
  skillId: string
  skillName: string
  status: 'ACTIVE' | 'ENDED'
  myRole: 'MENTOR' | 'LEARNER'
  totalMinutes: number
  sessions: SessionDto[]
  createdAt: string
}

export interface StatsDto {
  mostWantedSkills: Record<string, number>
  mostSolicitedMentors: Record<string, number>
  activePairs: number
}

const EXPIRY_MS = 14 * 86_400_000

// ---------- règles (identiques à SkillsService) ----------

const skillName = (id: string) => catalog.find((s) => s.id === id)?.name ?? '?'
const activeLearners = (mentorId: string) => pairs.filter((p) => p.mentorId === mentorId && p.status === 'ACTIVE').length
const effective = (r: RequestRecord): RequestDto['status'] => (r.status === 'PENDING' && new Date(r.createdAt).getTime() + EXPIRY_MS < Date.now() ? 'EXPIRED' : r.status)

function profileOf(userId: string): ProfileRecord {
  let p = profiles.find((x) => x.userId === userId)
  if (!p) {
    p = { userId, capacity: 3, offers: [], wants: [] }
    profiles.push(p)
  }
  return p
}

const toProfileDto = (p: ProfileRecord): ProfileDto => ({
  userId: p.userId,
  offers: p.offers.map((o) => ({ ...o, name: skillName(o.skillId) })).sort((a, b) => a.name.localeCompare(b.name)),
  wants: p.wants.map((id) => ({ id, name: skillName(id) })).sort((a, b) => a.name.localeCompare(b.name)),
  capacity: p.capacity,
  activeLearners: activeLearners(p.userId),
})

const toRequestDto = (r: RequestRecord): RequestDto => ({ ...r, learnerName: nameOf(r.learnerId), mentorName: nameOf(r.mentorId), skillName: skillName(r.skillId), status: effective(r) })

function toPairDto(p: PairRecord): PairDto {
  const me = currentUser()
  const list = sessions.filter((s) => s.pairId === p.id).sort((a, b) => b.date.localeCompare(a.date)).map((s) => ({ id: s.id, date: s.date, durationMinutes: s.durationMinutes, notes: s.notes, authorName: nameOf(s.authorId) }))
  return { ...p, mentorName: nameOf(p.mentorId), learnerName: nameOf(p.learnerId), skillName: skillName(p.skillId), myRole: p.mentorId === me.id ? 'MENTOR' : 'LEARNER', totalMinutes: list.reduce((s, x) => s + x.durationMinutes, 0), sessions: list }
}

function pendingFor(id: string): RequestRecord {
  const me = currentUser()
  const r = requests.find((x) => x.id === id) ?? notFound('Demande')
  if (r.mentorId !== me.id) forbidden('Seul le mentor sollicité répond à la demande')
  const s = effective(r)
  if (s !== 'PENDING') conflict('INVALID_STATUS_TRANSITION', `Cette demande est ${s}`)
  return r
}

function memberPair(id: string): PairRecord {
  const me = currentUser()
  const p = pairs.find((x) => x.id === id) ?? notFound('Binôme')
  if (p.mentorId !== me.id && p.learnerId !== me.id) forbidden('Réservé aux membres du binôme')
  return p
}

// ---------- endpoints ----------

/** GET /api/skills/catalog */
function listCatalog(): Promise<SkillDto[]> {
  return call('/api/skills/catalog', () => {
    currentUser()
    return [...catalog].sort((a, b) => a.name.localeCompare(b.name))
  })
}

/** GET /api/skills/profile/me */
function myProfile(): Promise<ProfileDto> {
  return call('/api/skills/profile/me', () => toProfileDto(profileOf(currentUser().id)))
}

/** PUT /api/skills/profile/me — niveau ≥ 3 pour enseigner, capacité 1 à 5 */
function updateProfile(req: ProfileRequest): Promise<ProfileDto> {
  return call('/api/skills/profile/me', () => {
    const me = currentUser()
    const fields: Record<string, string> = {}
    const seen = new Set<string>()
    req.offers.forEach((o, i) => {
      if (!(o.level >= 3 && o.level <= 4)) fields[`offers[${i}].level`] = 'doit être compris entre 3 et 4'
      if (seen.has(o.skillId)) fields[`offers[${i}].skillId`] = 'compétence déjà proposée'
      seen.add(o.skillId)
    })
    if (!(req.capacity >= 1 && req.capacity <= 5)) fields.capacity = 'doit être compris entre 1 et 5'
    else if (req.capacity < activeLearners(me.id)) fields.capacity = `ne peut pas être inférieure au nombre d'apprenants actifs (${activeLearners(me.id)})`
    if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
    const p = profileOf(me.id)
    Object.assign(p, { offers: req.offers.map((o) => ({ ...o })), wants: [...new Set(req.wants)], capacity: req.capacity })
    return toProfileDto(p)
  })
}

/** GET /api/skills/suggestions?skillId= — niveau ≥ 3, places restantes, jamais soi-même */
function suggestions(skillId: string): Promise<SuggestionDto[]> {
  return call('/api/skills/suggestions', () => {
    const me = currentUser()
    return profiles
      .filter((p) => p.userId !== me.id)
      .map((p) => ({ p, level: p.offers.find((o) => o.skillId === skillId)?.level ?? 0 }))
      .filter(({ level }) => level >= 3)
      .map(({ p, level }) => ({ mentorId: p.userId, mentorName: nameOf(p.userId), level, remainingPlaces: Math.max(0, p.capacity - activeLearners(p.userId)) }))
      .filter((s) => s.remainingPlaces > 0)
      .sort((a, b) => b.level - a.level || b.remainingPlaces - a.remainingPlaces)
  })
}

/** POST /api/skills/requests — pas soi-même, une demande ou un binôme actif par compétence */
function ask(mentorId: string, skillId: string, message: string): Promise<RequestDto> {
  return call('/api/skills/requests', () => {
    const me = currentUser()
    if (mentorId === me.id) conflict('SELF_MENTORING', 'On ne peut pas être son propre mentor')
    if (!catalog.some((s) => s.id === skillId)) notFound('Compétence')
    const level = profiles.find((p) => p.userId === mentorId)?.offers.find((o) => o.skillId === skillId)?.level ?? 0
    if (level < 3) invalid('mentorId', 'cette personne ne propose pas cette compétence au niveau 3 ou plus')
    const pending = requests.some((r) => r.learnerId === me.id && r.skillId === skillId && effective(r) === 'PENDING')
    const paired = pairs.some((p) => p.learnerId === me.id && p.skillId === skillId && p.status === 'ACTIVE')
    if (pending || paired) conflict('ALREADY_PAIRED', 'Vous avez déjà une demande ou un binôme actif sur cette compétence')
    const r: RequestRecord = { id: uuid(), learnerId: me.id, mentorId, skillId, message: message.trim() || null, status: 'PENDING', createdAt: nowIso(), decidedAt: null }
    requests.unshift(r)
    return toRequestDto(r)
  })
}

/** GET /api/skills/requests?box=sent|received */
function listRequests(box: 'sent' | 'received'): Promise<RequestDto[]> {
  return call('/api/skills/requests', () => {
    const me = currentUser()
    return requests.filter((r) => (box === 'sent' ? r.learnerId : r.mentorId) === me.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toRequestDto)
  })
}

/** POST /api/skills/requests/{id}/accept — mentor, dans la limite de sa capacité */
function accept(id: string): Promise<PairDto> {
  return call(`/api/skills/requests/${id}/accept`, () => {
    const me = currentUser()
    const r = pendingFor(id)
    if (activeLearners(me.id) >= profileOf(me.id).capacity) conflict('MENTOR_FULL', "Vous avez atteint votre nombre maximum d'apprenants")
    Object.assign(r, { status: 'ACCEPTED', decidedAt: nowIso() })
    const p: PairRecord = { id: uuid(), mentorId: r.mentorId, learnerId: r.learnerId, skillId: r.skillId, status: 'ACTIVE', createdAt: nowIso() }
    pairs.unshift(p)
    return toPairDto(p)
  })
}

/** POST /api/skills/requests/{id}/decline — mentor */
function decline(id: string): Promise<RequestDto> {
  return call(`/api/skills/requests/${id}/decline`, () => {
    const r = pendingFor(id)
    Object.assign(r, { status: 'DECLINED', decidedAt: nowIso() })
    return toRequestDto(r)
  })
}

/** GET /api/skills/pairs/me */
function myPairs(): Promise<PairDto[]> {
  return call('/api/skills/pairs/me', () => {
    const me = currentUser()
    return pairs.filter((p) => p.mentorId === me.id || p.learnerId === me.id).map(toPairDto)
  })
}

/** POST /api/skills/pairs/{id}/sessions — binôme actif */
function addSession(pairId: string, date: string, durationMinutes: number, notes: string): Promise<PairDto> {
  return call(`/api/skills/pairs/${pairId}/sessions`, () => {
    const p = memberPair(pairId)
    const fields: Record<string, string> = {}
    if (!date) fields.date = 'est obligatoire'
    else if (date > todayIso()) fields.date = "doit être une date dans le passé ou aujourd'hui"
    if (!(durationMinutes >= 15 && durationMinutes <= 480)) fields.durationMinutes = 'doit être compris entre 15 et 480'
    if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
    if (p.status !== 'ACTIVE') conflict('PAIR_ENDED', 'Ce binôme est terminé')
    sessions.push({ id: uuid(), pairId, authorId: currentUser().id, date, durationMinutes, notes: notes.trim() || null })
    return toPairDto(p)
  })
}

/** POST /api/skills/pairs/{id}/end */
function endPair(pairId: string): Promise<PairDto> {
  return call(`/api/skills/pairs/${pairId}/end`, () => {
    const p = memberPair(pairId)
    if (p.status !== 'ACTIVE') conflict('PAIR_ENDED', 'Ce binôme est déjà terminé')
    p.status = 'ENDED'
    return toPairDto(p)
  })
}

/** GET /api/skills/admin/stats — ADMIN */
function stats(): Promise<StatsDto> {
  return call('/api/skills/admin/stats', () => {
    requireAdmin()
    const wanted: Record<string, number> = {}
    profiles.forEach((p) => p.wants.forEach((w) => (wanted[skillName(w)] = (wanted[skillName(w)] ?? 0) + 1)))
    requests.forEach((r) => (wanted[skillName(r.skillId)] = (wanted[skillName(r.skillId)] ?? 0) + 1))
    const mentors: Record<string, number> = {}
    requests.forEach((r) => (mentors[nameOf(r.mentorId)] = (mentors[nameOf(r.mentorId)] ?? 0) + 1))
    const sort = (m: Record<string, number>) => Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10))
    return { mostWantedSkills: sort(wanted), mostSolicitedMentors: sort(mentors), activePairs: pairs.filter((p) => p.status === 'ACTIVE').length }
  })
}

export const mockApi = { ...authApi, listCatalog, myProfile, updateProfile, suggestions, ask, listRequests, accept, decline, myPairs, addSession, endPair, stats }
