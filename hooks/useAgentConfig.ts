import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api/client'
import type { AgentConfig } from '../types/database'

interface AgentConfigResponse {
  agent_config: AgentConfig
}

export function useAgentConfig() {
  return useQuery({
    queryKey: ['agent-config'],
    queryFn: () => api.get<AgentConfigResponse>('/restaurants/me/agent-config'),
  })
}

export function useUpdateAgentConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<AgentConfig>) =>
      api.patch<AgentConfigResponse>('/restaurants/me/agent-config', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-config'] })
      queryClient.invalidateQueries({ queryKey: ['restaurant'] })
    },
  })
}

export function useSetupAgent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<AgentConfig>) =>
      api.post<AgentConfigResponse>('/restaurants/me/setup-agent', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-config'] })
      queryClient.invalidateQueries({ queryKey: ['restaurant'] })
    },
  })
}
