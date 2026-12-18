// Données de démonstration, chargées en mémoire au démarrage de l'application.
import type { Role } from './api'

export interface MockUser {
  id: string
  email: string
  password: string
  displayName: string
  role: Role
  enabled: boolean
  note?: string
}

export const users: MockUser[] = [
  { id: 'u-admin', email: 'admin@example.com', password: 'admin123', displayName: 'Admin Démo', role: 'ADMIN', enabled: true },
  { id: 'u-mona', email: 'mona@example.com', password: 'mona123', displayName: 'Mona Mentor', role: 'USER', enabled: true, note: 'experte React (1 place restante)' },
  { id: 'u-max', email: 'max@example.com', password: 'max123', displayName: 'Max Martin', role: 'USER', enabled: true, note: 'mentor SQL et Java' },
  { id: 'u-alice', email: 'alice@example.com', password: 'alice123', displayName: 'Alice Martin', role: 'USER', enabled: true, note: 'apprend React avec Mona' },
  { id: 'u-bob', email: 'bob@example.com', password: 'bob123', displayName: 'Bob Durand', role: 'USER', enabled: true, note: 'cherche un mentor' },
]

// ---------- Bourse aux compétences ----------

export interface SkillRecord {
  id: string
  name: string
}

export interface ProfileRecord {
  userId: string
  capacity: number
  offers: { skillId: string; level: number }[]
  wants: string[]
}

export interface RequestRecord {
  id: string
  learnerId: string
  mentorId: string
  skillId: string
  message: string | null
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED'
  createdAt: string
  decidedAt: string | null
}

export interface PairRecord {
  id: string
  mentorId: string
  learnerId: string
  skillId: string
  status: 'ACTIVE' | 'ENDED'
  createdAt: string
}

export interface SessionRecord {
  id: string
  pairId: string
  authorId: string
  date: string
  durationMinutes: number
  notes: string | null
}

export const catalog: SkillRecord[] = ['React', 'TypeScript', 'SQL', 'Java', 'Docker', 'Prise de parole', 'Excel', 'Design UX'].map((name, i) => ({ id: `sk-${i + 1}`, name }))

export const profiles: ProfileRecord[] = [
  { userId: 'u-mona', capacity: 2, offers: [{ skillId: 'sk-1', level: 4 }, { skillId: 'sk-2', level: 4 }, { skillId: 'sk-8', level: 3 }], wants: ['sk-5'] },
  { userId: 'u-max', capacity: 3, offers: [{ skillId: 'sk-3', level: 4 }, { skillId: 'sk-4', level: 3 }, { skillId: 'sk-1', level: 3 }], wants: ['sk-6'] },
  { userId: 'u-alice', capacity: 1, offers: [{ skillId: 'sk-7', level: 4 }], wants: ['sk-1', 'sk-5'] },
  { userId: 'u-bob', capacity: 1, offers: [], wants: ['sk-1', 'sk-3'] },
  { userId: 'u-admin', capacity: 3, offers: [{ skillId: 'sk-5', level: 4 }, { skillId: 'sk-6', level: 3 }], wants: [] },
]

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

export const requests: RequestRecord[] = [
  { id: 'rq-1', learnerId: 'u-alice', mentorId: 'u-mona', skillId: 'sk-1', message: 'Je débute avec les hooks.', status: 'ACCEPTED', createdAt: ago(20), decidedAt: ago(19) },
  { id: 'rq-2', learnerId: 'u-bob', mentorId: 'u-max', skillId: 'sk-3', message: 'Besoin d\'aide sur les jointures.', status: 'PENDING', createdAt: ago(2), decidedAt: null },
  { id: 'rq-3', learnerId: 'u-bob', mentorId: 'u-mona', skillId: 'sk-2', message: null, status: 'PENDING', createdAt: ago(16), decidedAt: null },
]

export const pairs: PairRecord[] = [{ id: 'pr-1', mentorId: 'u-mona', learnerId: 'u-alice', skillId: 'sk-1', status: 'ACTIVE', createdAt: ago(19) }]

export const sessions: SessionRecord[] = [
  { id: 'ss-1', pairId: 'pr-1', authorId: 'u-mona', date: ago(14).slice(0, 10), durationMinutes: 60, notes: 'Composants et props.' },
  { id: 'ss-2', pairId: 'pr-1', authorId: 'u-alice', date: ago(7).slice(0, 10), durationMinutes: 45, notes: 'useState et useEffect.' },
]
