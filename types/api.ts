import type {
  Restaurant,
  AgentConfig,
  MenuCategory,
  MenuItem,
  Ingredient,
  ItemIngredient,
  Reservation,
  Order,
  SupportTicket,
  TicketMessage,
  FaqCategory,
  FaqArticle,
  SubscriptionTier,
  SubscriptionStatus,
} from './database'

export interface ApiError {
  message: string
  code?: string
  status?: number
}

// Auth
export interface RegisterPayload {
  email: string
  password: string
  restaurantName: string
  phone: string
}

export interface AuthResponse {
  user: {
    id: string
    email: string
    first_name: string
    last_name: string
  }
  token: string
}

// Restaurant
export interface RestaurantResponse {
  restaurant: Restaurant
  agent_config: AgentConfig
}

// Menu
export interface MenuResponse {
  categories: MenuCategory[]
}

export interface MenuItemResponse {
  item: MenuItem
}

// Reservations
export interface ReservationsResponse {
  reservations: Reservation[]
  total: number
}

export interface ReservationResponse {
  reservation: Reservation
}

// Orders
export interface OrdersResponse {
  orders: Order[]
  total: number
}

export interface OrderResponse {
  order: Order
}

// Support
export interface TicketsResponse {
  tickets: SupportTicket[]
  total: number
}

export interface TicketResponse {
  ticket: SupportTicket
}

export interface TicketMessagesResponse {
  messages: TicketMessage[]
}

// FAQ
export interface FaqCategoriesResponse {
  categories: FaqCategory[]
}

export interface FaqArticleResponse {
  article: FaqArticle
}

// Stats
export interface StatsResponse {
  period: string
  calls: {
    total: number
    delta: number
    by_outcome: Record<string, number>
    simultaneous_record: number
    simultaneous_record_date: string
    simultaneous_occurrences: number
    lost_without_agent: number
  }
  reservations: {
    total: number
    revenue: number
  }
  orders: {
    total: number
    revenue: number
  }
  time_saved_hours: number
  roi_multiplier: number
  conversion_rate: number
  heatmap: Array<{ hour: number; day: number; count: number }>
}

// Subscription
export interface SubscriptionResponse {
  subscription: {
    tier: SubscriptionTier
    status: SubscriptionStatus
    trial_ends_at: string | null
    trial_started_at: string | null
    current_period_end: string | null
    calls_used: number
    calls_included: number
  }
}

export interface CheckoutResponse {
  url: string
}

export interface PortalResponse {
  url: string
}

// Daily stats card
export interface DailyStats {
  calls_today: number
  reservations_today: number
  orders_today: number
  revenue_today: number
}

// Ingrédients
export interface IngredientsResponse {
  ingredients: Ingredient[]
}

export interface IngredientResponse {
  ingredient: Ingredient
}

export interface ItemIngredientsResponse {
  ingredients: (ItemIngredient & { ingredient: Ingredient })[]
}
