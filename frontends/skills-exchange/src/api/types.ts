export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: string
  updatedAt: string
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

export type Tokens = Pick<TokenResponse, 'accessToken' | 'refreshToken' | 'expiresIn'>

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

export interface CreateUserRequest {
  email: string
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface UserListQuery {
  page?: number
  size?: number
  search?: string
}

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

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'

export interface RequestDto {
  id: string
  learnerId: string
  learnerName: string
  mentorId: string
  mentorName: string
  skillId: string
  skillName: string
  message: string | null
  status: RequestStatus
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

export type PairStatus = 'ACTIVE' | 'ENDED'

export interface PairDto {
  id: string
  mentorId: string
  mentorName: string
  learnerId: string
  learnerName: string
  skillId: string
  skillName: string
  status: PairStatus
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

export type RequestBox = 'sent' | 'received'
