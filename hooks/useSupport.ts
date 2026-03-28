import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api/client'
import type { SupportTicket, TicketMessage, FaqCategory, FaqArticle } from '../types/database'

// Shapes réelles retournées par l'API NestJS
interface TicketWithMessages extends SupportTicket {
  messages: TicketMessage[]
}

interface FaqCategoriesResponse {
  categories: FaqCategory[]
}

interface FaqArticleResponse {
  article: FaqArticle
}

interface FaqArticlesResponse {
  articles: FaqArticle[]
}

// GET /support/tickets → SupportTicket[] (tableau direct)
export function useTickets() {
  return useQuery({
    queryKey: ['tickets'],
    queryFn: () => api.get<SupportTicket[]>('/support/tickets'),
  })
}

// GET /support/tickets/:id → ticket + messages inclus
export function useTicket(id: string) {
  return useQuery({
    queryKey: ['ticket', id],
    queryFn: () => api.get<TicketWithMessages>(`/support/tickets/${id}`),
    enabled: !!id,
  })
}

export function useCreateTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { subject: string; category: string; message: string }) =>
      api.post<SupportTicket>('/support/tickets', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets'] }),
  })
}

// POST /support/tickets/:id/messages → TicketMessage direct
export function useSendTicketMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, content }: { ticketId: string; content: string }) =>
      api.post<TicketMessage>(`/support/tickets/${ticketId}/messages`, { content }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ticket', variables.ticketId] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

// GET /support/faq → tableau de catégories avec articles
export function useFaqCategories() {
  return useQuery({
    queryKey: ['faq-categories'],
    queryFn: () => api.get<FaqCategory[]>('/support/faq'),
    staleTime: 10 * 60 * 1000,
  })
}

export function useFaqArticles(categoryId?: string) {
  const query = categoryId ? `?category_id=${categoryId}` : ''
  return useQuery({
    queryKey: ['faq-articles', categoryId],
    queryFn: () => api.get<FaqArticlesResponse>(`/faq/articles${query}`),
    staleTime: 10 * 60 * 1000,
  })
}

export function useFaqArticle(id: string) {
  return useQuery({
    queryKey: ['faq-article', id],
    queryFn: () => api.get<FaqArticleResponse>(`/faq/articles/${id}`),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  })
}

export function useRateFaqArticle() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, helpful }: { id: string; helpful: boolean }) =>
      api.post<void>(`/faq/articles/${id}/rate`, { helpful }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['faq-article', variables.id] })
    },
  })
}
