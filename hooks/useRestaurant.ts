import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api/client'
import type { Restaurant, AgentConfig } from '../types/database'
import type { RestaurantResponse } from '../types/api'

export function useRestaurant() {
  return useQuery({
    queryKey: ['restaurant'],
    queryFn: () => api.get<RestaurantResponse>('/restaurants/me'),
  })
}

export function useUpdateRestaurant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Restaurant>) =>
      api.patch<RestaurantResponse>('/restaurants/me', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restaurant'] }),
  })
}

export function useUpdateAgentConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<AgentConfig>) =>
      api.patch<{ agent_config: AgentConfig }>('/restaurants/me/agent-config', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restaurant'] }),
  })
}

export function useToggleAgent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.patch<RestaurantResponse>('/restaurants/me/toggle-agent'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restaurant'] }),
  })
}

export function useToggleOpen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.patch<RestaurantResponse>('/restaurants/me/toggle-open'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restaurant'] }),
  })
}

export function useRequestSetup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<RestaurantResponse>('/restaurants/me/request-setup'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['restaurant'] }),
  })
}
