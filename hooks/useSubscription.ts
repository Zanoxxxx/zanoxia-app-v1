import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '../lib/api/client'
import type { SubscriptionResponse, CheckoutResponse, PortalResponse } from '../types/api'

export function useSubscription() {
  return useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.get<SubscriptionResponse>('/subscription'),
  })
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: (tier: string) =>
      api.post<CheckoutResponse>('/subscription/checkout', { tier }),
  })
}

export function useGetPortalUrl() {
  return useMutation({
    mutationFn: () => api.post<PortalResponse>('/subscription/portal'),
  })
}

export function useUsage() {
  return useQuery({
    queryKey: ['usage'],
    queryFn: () =>
      api.get<{ calls_used: number; calls_included: number; reset_date: string }>(
        '/subscription/usage'
      ),
  })
}
