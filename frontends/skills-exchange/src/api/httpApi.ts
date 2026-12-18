import type { Api } from './contract'
import type { HttpClient } from './http'
import type { Session } from './session'
import { getDemoAccounts } from './demoAccounts'
import type {
  Page,
  PairDto,
  ProfileDto,
  RequestDto,
  SkillDto,
  StatsDto,
  SuggestionDto,
  TokenResponse,
  UserDto,
} from './types'

export function createHttpApi(http: HttpClient, session: Session): Api {
  return {
    auth: {
      async login(email, password) {
        const response = await http.post<TokenResponse>('/api/auth/login', { body: { email, password }, auth: false })
        session.save(response)
        return response.user
      },
      async restore() {
        if (!session.refreshToken()) return null
        return http.get<UserDto>('/api/auth/me')
      },
      logout() {
        session.clear()
      },
      onSessionExpired: (listener) => session.onExpired(listener),
      demoAccounts: getDemoAccounts,
    },

    users: {
      list: (query, signal) => http.get<Page<UserDto>>('/api/users', { query: { ...query }, signal }),
      create: (request) => http.post<UserDto>('/api/users', { body: request }),
      update: (id, request) => http.put<UserDto>(`/api/users/${id}`, { body: request }),
      remove: (id) => http.delete<void>(`/api/users/${id}`),
    },

    skills: {
      listCatalog: (signal) => http.get<SkillDto[]>('/api/skills/catalog', { signal }),
      myProfile: (signal) => http.get<ProfileDto>('/api/skills/profile/me', { signal }),
      updateProfile: (request) => http.put<ProfileDto>('/api/skills/profile/me', { body: request }),
      suggestions: (skillId, signal) => http.get<SuggestionDto[]>('/api/skills/suggestions', { query: { skillId }, signal }),
      ask: (mentorId, skillId, message) =>
        http.post<RequestDto>('/api/skills/requests', { body: { mentorId, skillId, message: message.trim() || null } }),
      listRequests: (box, signal) => http.get<RequestDto[]>('/api/skills/requests', { query: { box }, signal }),
      accept: (id) => http.post<PairDto>(`/api/skills/requests/${id}/accept`),
      decline: (id) => http.post<RequestDto>(`/api/skills/requests/${id}/decline`),
      myPairs: (signal) => http.get<PairDto[]>('/api/skills/pairs/me', { signal }),
      addSession: (pairId, date, durationMinutes, notes) =>
        http.post<PairDto>(`/api/skills/pairs/${pairId}/sessions`, {
          body: { date, durationMinutes, notes: notes.trim() || null },
        }),
      endPair: (pairId) => http.post<PairDto>(`/api/skills/pairs/${pairId}/end`),
      stats: (signal) => http.get<StatsDto>('/api/skills/admin/stats', { signal }),
    },
  }
}
