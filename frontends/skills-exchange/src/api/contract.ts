import type {
  CreateUserRequest,
  DemoAccount,
  Page,
  PairDto,
  ProfileDto,
  ProfileRequest,
  RequestBox,
  RequestDto,
  SkillDto,
  StatsDto,
  SuggestionDto,
  UpdateUserRequest,
  UserDto,
  UserListQuery,
} from './types'

export interface AuthApi {
  login(email: string, password: string): Promise<UserDto>
  restore(): Promise<UserDto | null>
  logout(): void
  onSessionExpired(listener: () => void): () => void
  demoAccounts(): DemoAccount[]
}

export interface UsersApi {
  list(query: UserListQuery, signal?: AbortSignal): Promise<Page<UserDto>>
  create(request: CreateUserRequest): Promise<UserDto>
  update(id: string, request: UpdateUserRequest): Promise<UserDto>
  remove(id: string): Promise<void>
}

export interface SkillsApi {
  listCatalog(signal?: AbortSignal): Promise<SkillDto[]>
  myProfile(signal?: AbortSignal): Promise<ProfileDto>
  updateProfile(request: ProfileRequest): Promise<ProfileDto>
  suggestions(skillId: string, signal?: AbortSignal): Promise<SuggestionDto[]>
  ask(mentorId: string, skillId: string, message: string): Promise<RequestDto>
  listRequests(box: RequestBox, signal?: AbortSignal): Promise<RequestDto[]>
  accept(id: string): Promise<PairDto>
  decline(id: string): Promise<RequestDto>
  myPairs(signal?: AbortSignal): Promise<PairDto[]>
  addSession(pairId: string, date: string, durationMinutes: number, notes: string): Promise<PairDto>
  endPair(pairId: string): Promise<PairDto>
  stats(signal?: AbortSignal): Promise<StatsDto>
}

export interface Api {
  auth: AuthApi
  users: UsersApi
  skills: SkillsApi
}
