import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api/client'
import type { Reservation, ReservationStatus } from '../types/database'

interface ReservationsResponse {
  reservations: Reservation[]
  total: number
}

interface ReservationResponse {
  reservation: Reservation
}

export interface ManualReservationPayload {
  customer_name: string
  customer_phone?: string
  party_size: number
  reservation_date: string
  reservation_time: string
  notes?: string
}

export function useReservations(date?: string, status?: ReservationStatus) {
  const params = new URLSearchParams()
  if (date) params.set('date', date)
  if (status) params.set('status', status)
  const query = params.toString()

  return useQuery({
    queryKey: ['reservations', date, status],
    queryFn: () =>
      api.get<ReservationsResponse>(`/reservations${query ? `?${query}` : ''}`),
  })
}

export function useReservation(id: string) {
  return useQuery({
    queryKey: ['reservations', id],
    queryFn: () => api.get<ReservationResponse>(`/reservations/${id}`),
    enabled: !!id,
  })
}

export function useUpdateReservationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string
      status: ReservationStatus
    }) =>
      api.patch<ReservationResponse>(`/reservations/${id}`, { status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['reservations'] }),
  })
}

export function useCreateReservation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: ManualReservationPayload) =>
      api.post<ReservationResponse>('/reservations/manual', data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['reservations'] }),
  })
}
