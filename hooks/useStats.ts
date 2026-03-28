import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api/client'
import type { StatsResponse } from '../types/api'

export function useStats(period: '7d' | '30d' | '3m' | 'all' = '30d') {
  return useQuery({
    queryKey: ['stats', period],
    queryFn: () => api.get<StatsResponse>(`/stats?period=${period}`),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
