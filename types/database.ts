export type SubscriptionTier = 'starter' | 'growth' | 'premium'
export type SubscriptionStatus = 'active' | 'inactive' | 'trial' | 'past_due'
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'
export type TicketStatus = 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TicketCategory = 'technical' | 'billing' | 'setup' | 'menu' | 'feature' | 'other'
export type CallOutcome =
  | 'reservation_created'
  | 'order_created'
  | 'info_provided'
  | 'transferred'
  | 'no_answer'
  | 'out_of_scope'

export interface Restaurant {
  id: string
  owner_id: string
  name: string
  phone: string
  owner_firstname?: string
  owner_lastname?: string
  owner_phone?: string
  address?: string
  cuisine_type?: string
  description?: string
  seats?: number
  subscription_tier: SubscriptionTier
  subscription_status: SubscriptionStatus
  stripe_customer_id?: string
  vapi_assistant_id?: string
  agent_phone_number?: string
  is_open: boolean
  monthly_calls_included: number
  monthly_calls_used: number
  calls_reset_date?: string
  trial_started_at?: string | null
  trial_ends_at?: string | null
  setup_completed_at?: string | null
  setup_requested_at?: string | null
  created_at: string
}

export interface AgentConfig {
  id: string
  restaurant_id: string
  voice_id: string
  agent_name: string
  welcome_message?: string
  max_items_per_order: number
  max_order_price: number
  language: string
  active_hours?: Record<string, { open: string; close: string; closed: boolean }>
  average_ticket: number
  is_active: boolean
}

export interface MenuCategory {
  id: string
  restaurant_id: string
  name: string
  position: number
  is_active: boolean
  items?: MenuItem[]
}

export interface MenuItem {
  id: string
  restaurant_id: string
  category_id?: string
  name: string
  description?: string
  price: number
  prep_time_minutes: number
  can_parallel: boolean
  is_available: boolean
  image_url?: string
  allergens?: string[]
  position: number
  option_groups?: ItemOptionGroup[]
}

export interface ItemOptionGroup {
  id: string
  item_id: string
  name: string
  is_required: boolean
  is_multiple: boolean
  min_choices: number
  max_choices: number
  position: number
  choices?: ItemOptionChoice[]
}

export interface ItemOptionChoice {
  id: string
  group_id: string
  name: string
  price_extra: number
  is_available: boolean
  position: number
}

export interface Reservation {
  id: string
  restaurant_id: string
  customer_name: string
  customer_phone: string
  party_size: number
  reservation_date: string
  reservation_time: string
  status: ReservationStatus
  notes?: string | null
  google_event_id?: string
  created_at: string
}

export interface Order {
  id: string
  restaurant_id: string
  customer_name: string
  customer_phone: string
  order_type: 'pickup' | 'delivery'
  status: OrderStatus
  total_price: number
  estimated_ready_at?: string
  delivery_address?: string
  notes?: string
  items?: OrderItem[]
  created_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  menu_item_id: string
  quantity: number
  unit_price: number
  choices?: Record<string, string>
}

export interface SupportTicket {
  id: string
  restaurant_id: string
  assigned_to?: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  created_at: string
  updated_at: string
  resolved_at?: string
  messages?: TicketMessage[]
}

export interface TicketMessage {
  id: string
  ticket_id: string
  sender_type: 'restaurant' | 'team'
  sender_id: string
  sender_name: string
  content: string
  is_internal: boolean
  created_at: string
}

export type IngredientUnit = 'g' | 'kg' | 'L' | 'cl' | 'ml' | 'pièce' | 'portion'

export interface Ingredient {
  id: string
  restaurant_id: string
  name: string
  unit: IngredientUnit
  quantity_in_stock: number
  alert_threshold: number | null
  created_at: string
}

export interface ItemIngredient {
  id: string
  menu_item_id: string
  ingredient_id: string
  quantity_used: number
  ingredient?: Ingredient
}

export interface FaqCategory {
  id: string
  name: string
  icon?: string
  position: number
  articles?: FaqArticle[]
}

export interface FaqArticle {
  id: string
  category_id?: string
  title: string
  content: string
  is_published: boolean
  helpful_yes: number
  helpful_no: number
  position: number
  created_at: string
  updated_at: string
}
