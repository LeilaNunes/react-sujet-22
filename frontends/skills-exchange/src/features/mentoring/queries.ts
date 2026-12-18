import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api'
import type { ProfileRequest, RequestBox } from '../../api/types'

export const mentoringKeys = {
  catalog: ['skills', 'catalog'] as const,
  profile: ['skills', 'profile'] as const,
  suggestions: (skillId: string) => ['skills', 'suggestions', skillId] as const,
  requests: (box: RequestBox) => ['skills', 'requests', box] as const,
  allRequests: ['skills', 'requests'] as const,
  pairs: ['skills', 'pairs'] as const,
  stats: ['skills', 'stats'] as const,
}

export function useCatalog() {
  return useQuery({ queryKey: mentoringKeys.catalog, queryFn: ({ signal }) => api.skills.listCatalog(signal) })
}

export function useMyProfile() {
  return useQuery({ queryKey: mentoringKeys.profile, queryFn: ({ signal }) => api.skills.myProfile(signal) })
}

export function useSuggestions(skillId: string) {
  return useQuery({
    queryKey: mentoringKeys.suggestions(skillId),
    queryFn: ({ signal }) => api.skills.suggestions(skillId, signal),
    enabled: skillId !== '',
  })
}

export function useRequests(box: RequestBox) {
  return useQuery({ queryKey: mentoringKeys.requests(box), queryFn: ({ signal }) => api.skills.listRequests(box, signal) })
}

export function usePairs() {
  return useQuery({ queryKey: mentoringKeys.pairs, queryFn: ({ signal }) => api.skills.myPairs(signal) })
}

export function useStats() {
  return useQuery({ queryKey: mentoringKeys.stats, queryFn: ({ signal }) => api.skills.stats(signal) })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: ProfileRequest) => api.skills.updateProfile(request),
    onSuccess: (profile) => {
      queryClient.setQueryData(mentoringKeys.profile, profile)
      return queryClient.invalidateQueries({ queryKey: ['skills', 'suggestions'] })
    },
  })
}

export function useAskMentor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { mentorId: string; skillId: string; message: string }) =>
      api.skills.ask(input.mentorId, input.skillId, input.message),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mentoringKeys.allRequests }),
  })
}

export function useAcceptRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.skills.accept(id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: mentoringKeys.allRequests }),
        queryClient.invalidateQueries({ queryKey: mentoringKeys.pairs }),
        queryClient.invalidateQueries({ queryKey: mentoringKeys.profile }),
      ]),
  })
}

export function useDeclineRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.skills.decline(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mentoringKeys.allRequests }),
  })
}

export function useEndPair() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (pairId: string) => api.skills.endPair(pairId),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: mentoringKeys.pairs }),
        queryClient.invalidateQueries({ queryKey: mentoringKeys.profile }),
      ]),
  })
}

export function useAddSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { pairId: string; date: string; durationMinutes: number; notes: string }) =>
      api.skills.addSession(input.pairId, input.date, input.durationMinutes, input.notes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mentoringKeys.pairs }),
  })
}
