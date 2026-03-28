import type {
  Restaurant,
  MenuCategory,
  MenuItem,
  Reservation,
  Order,
  SupportTicket,
  FaqCategory,
  FaqArticle,
} from '../types/database'

export const mockRestaurant: Restaurant = {
  id: 'mock-restaurant-id',
  owner_id: 'mock-owner-id',
  name: 'Tacos & Co',
  phone: '+33612345678',
  address: '15 rue de la Paix, 75001 Paris',
  cuisine_type: 'Mexican/Fast-Food',
  subscription_tier: 'growth',
  subscription_status: 'active',
  is_open: true,
  monthly_calls_included: 400,
  monthly_calls_used: 287,
  trial_started_at: null,
  trial_ends_at: null,
  setup_completed_at: '2025-02-20T10:00:00Z',
  setup_requested_at: '2025-02-15T14:30:00Z',
  created_at: '2025-02-10T09:00:00Z',
}

export const mockMenuCategories: MenuCategory[] = [
  { id: 'cat-1', restaurant_id: 'mock-restaurant-id', name: 'Tacos', position: 0, is_active: true },
  { id: 'cat-2', restaurant_id: 'mock-restaurant-id', name: 'Burgers', position: 1, is_active: true },
  { id: 'cat-3', restaurant_id: 'mock-restaurant-id', name: 'Boissons', position: 2, is_active: true },
]

export const mockMenuItems: MenuItem[] = [
  {
    id: 'item-1',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-1',
    name: 'Tacos Classic',
    price: 8.5,
    prep_time_minutes: 8,
    can_parallel: true,
    is_available: true,
    position: 0,
  },
  {
    id: 'item-2',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-1',
    name: 'Tacos XL',
    price: 11.5,
    prep_time_minutes: 10,
    can_parallel: true,
    is_available: true,
    position: 1,
  },
  {
    id: 'item-3',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-1',
    name: 'Tacos Végétarien',
    price: 9.0,
    prep_time_minutes: 7,
    can_parallel: true,
    is_available: false,
    position: 2,
  },
  {
    id: 'item-4',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-2',
    name: 'Burger Maison',
    price: 12.0,
    prep_time_minutes: 12,
    can_parallel: false,
    is_available: true,
    position: 0,
  },
  {
    id: 'item-5',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-2',
    name: 'Burger Bacon',
    price: 13.5,
    prep_time_minutes: 12,
    can_parallel: false,
    is_available: true,
    position: 1,
  },
  {
    id: 'item-6',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-3',
    name: 'Coca-Cola',
    price: 2.5,
    prep_time_minutes: 1,
    can_parallel: true,
    is_available: true,
    position: 0,
  },
  {
    id: 'item-7',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-3',
    name: 'Eau minérale',
    price: 1.5,
    prep_time_minutes: 1,
    can_parallel: true,
    is_available: true,
    position: 1,
  },
  {
    id: 'item-8',
    restaurant_id: 'mock-restaurant-id',
    category_id: 'cat-3',
    name: "Jus d'orange frais",
    price: 3.5,
    prep_time_minutes: 3,
    can_parallel: true,
    is_available: true,
    position: 2,
  },
]

const customerNames = [
  'Marie Martin',
  'Pierre Dupont',
  'Sophie Lemaire',
  'Lucas Bernard',
  'Emma Wilson',
  'Thomas Moreau',
  'Léa Petit',
  'Antoine Roux',
  'Camille Blanc',
  'Maxime Girard',
]

const partySizes = [2, 4, 2, 6, 3, 2, 4, 2, 5, 3]
const times = [
  '12:30',
  '13:00',
  '19:30',
  '20:00',
  '12:00',
  '13:30',
  '19:00',
  '20:30',
  '12:30',
  '19:30',
]
const statuses: Reservation['status'][] = [
  'confirmed',
  'pending',
  'confirmed',
  'cancelled',
  'completed',
  'confirmed',
  'pending',
  'confirmed',
  'completed',
  'confirmed',
]

export const mockReservations: Reservation[] = Array.from({ length: 10 }, (_, i) => ({
  id: `res-${i + 1}`,
  restaurant_id: 'mock-restaurant-id',
  customer_name: customerNames[i],
  customer_phone: `+3361234567${i}`,
  party_size: partySizes[i],
  reservation_date: new Date(Date.now() + (i - 5) * 86400000).toISOString().split('T')[0],
  reservation_time: times[i],
  status: statuses[i],
  notes: i % 3 === 0 ? 'Allergie aux arachides' : null,
  created_at: new Date(Date.now() - i * 3600000).toISOString(),
}))

export const mockOrders: Order[] = [
  {
    id: 'ord-1',
    restaurant_id: 'mock-restaurant-id',
    customer_name: 'Jean Dupont',
    customer_phone: '+33612345678',
    order_type: 'pickup',
    status: 'preparing',
    total_price: 22.5,
    estimated_ready_at: new Date(Date.now() + 900000).toISOString(),
    created_at: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: 'ord-2',
    restaurant_id: 'mock-restaurant-id',
    customer_name: 'Marie Curie',
    customer_phone: '+33698765432',
    order_type: 'delivery',
    status: 'pending',
    total_price: 35.0,
    delivery_address: '10 rue Victor Hugo, Paris',
    created_at: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 'ord-3',
    restaurant_id: 'mock-restaurant-id',
    customer_name: 'Pierre Durand',
    customer_phone: '+33655544433',
    order_type: 'pickup',
    status: 'ready',
    total_price: 18.5,
    created_at: new Date(Date.now() - 1200000).toISOString(),
  },
  {
    id: 'ord-4',
    restaurant_id: 'mock-restaurant-id',
    customer_name: 'Lucie Petit',
    customer_phone: '+33677889900',
    order_type: 'pickup',
    status: 'delivered',
    total_price: 27.0,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'ord-5',
    restaurant_id: 'mock-restaurant-id',
    customer_name: 'Marc Leroy',
    customer_phone: '+33644556677',
    order_type: 'delivery',
    status: 'cancelled',
    total_price: 15.5,
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
]

export const mockTickets: SupportTicket[] = [
  {
    id: 'ticket-1',
    restaurant_id: 'mock-restaurant-id',
    subject: "L'agent répond pas à mes questions sur les allergènes",
    status: 'open',
    priority: 'high',
    category: 'technical',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'ticket-2',
    restaurant_id: 'mock-restaurant-id',
    subject: 'Demande de modification de ma formule',
    status: 'in_progress',
    priority: 'medium',
    category: 'billing',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'ticket-3',
    restaurant_id: 'mock-restaurant-id',
    subject: 'Configuration des horaires du dimanche',
    status: 'resolved',
    priority: 'low',
    category: 'setup',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    resolved_at: new Date(Date.now() - 86400000).toISOString(),
  },
]

export const mockFaqCategories: FaqCategory[] = [
  { id: 'faq-cat-1', name: 'Agent vocal', icon: '🤖', position: 0 },
  { id: 'faq-cat-2', name: 'Facturation', icon: '💳', position: 1 },
  { id: 'faq-cat-3', name: 'Menu & Commandes', icon: '🍽️', position: 2 },
  { id: 'faq-cat-4', name: 'Réservations', icon: '📅', position: 3 },
]

export const mockFaqArticles: FaqArticle[] = [
  {
    id: 'faq-1',
    category_id: 'faq-cat-1',
    title: 'Comment activer mon agent vocal ?',
    content:
      "## Activer votre agent\n\nPour activer votre agent vocal, rendez-vous dans **Paramètres > Agent vocal** et activez le toggle \"Agent actif\".\n\nAssurez-vous d'avoir configuré :\n- Le message d'accueil\n- Les horaires d'ouverture\n- Le menu à jour",
    is_published: true,
    helpful_yes: 23,
    helpful_no: 2,
    position: 0,
    created_at: new Date(Date.now() - 2592000000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'faq-2',
    category_id: 'faq-cat-2',
    title: 'Comment fonctionne la facturation ?',
    content:
      "## Facturation mensuelle\n\nVotre abonnement est facturé mensuellement le même jour chaque mois.\n\nLes appels supplémentaires au-delà de votre forfait sont facturés à **0.18€/appel** en fin de mois.",
    is_published: true,
    helpful_yes: 15,
    helpful_no: 1,
    position: 0,
    created_at: new Date(Date.now() - 2592000000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'faq-3',
    category_id: 'faq-cat-1',
    title: "Que faire si l'agent ne comprend pas certains plats ?",
    content:
      "## Améliorer la reconnaissance des plats\n\nSi votre agent ne reconnaît pas certains plats, vérifiez que :\n1. Le nom du plat dans le menu est clair et sans abréviations\n2. La description est complète\n3. Vous avez bien sauvegardé les modifications",
    is_published: true,
    helpful_yes: 19,
    helpful_no: 3,
    position: 1,
    created_at: new Date(Date.now() - 2592000000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'faq-4',
    category_id: 'faq-cat-3',
    title: 'Comment modifier les disponibilités en temps réel ?',
    content:
      "## Gérer les disponibilités\n\nDepuis l'écran Menu, vous pouvez activer/désactiver rapidement un plat en tapant le toggle de disponibilité à côté de chaque article.",
    is_published: true,
    helpful_yes: 31,
    helpful_no: 0,
    position: 0,
    created_at: new Date(Date.now() - 2592000000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'faq-5',
    category_id: 'faq-cat-4',
    title: 'Comment les réservations apparaissent-elles dans Google Calendar ?',
    content:
      '## Synchronisation Google Calendar\n\nUne fois Google Calendar connecté dans **Paramètres > Google Calendar**, chaque nouvelle réservation crée automatiquement un événement dans votre agenda.',
    is_published: true,
    helpful_yes: 12,
    helpful_no: 1,
    position: 0,
    created_at: new Date(Date.now() - 2592000000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
]

export const mockHeatmapData = (() => {
  const data: Array<{ hour: number; day: number; count: number }> = []
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      let count = 0
      if (hour >= 12 && hour <= 14) count = Math.floor(Math.random() * 5) + 2
      if (hour >= 19 && hour <= 22) count = Math.floor(Math.random() * 8) + 3
      if (day >= 4 && hour >= 19 && hour <= 22)
        count = Math.floor(Math.random() * 12) + 6
      data.push({ hour, day, count })
    }
  }
  return data
})()

export const mockDailyStats = {
  calls_today: 23,
  reservations_today: 8,
  orders_today: 12,
  revenue_today: 340.5,
}

export const mockStats = {
  period: '30d',
  calls: {
    total: 287,
    delta: 12,
    by_outcome: {
      reservation_created: 92,
      order_created: 78,
      info_provided: 65,
      transferred: 24,
      no_answer: 18,
      out_of_scope: 10,
    },
    simultaneous_record: 6,
    simultaneous_record_date: '2025-02-14T20:30:00Z',
    simultaneous_occurrences: 14,
    lost_without_agent: 97,
  },
  reservations: {
    total: 156,
    revenue: 4680,
  },
  orders: {
    total: 203,
    revenue: 3654,
  },
  time_saved_hours: 47.5,
  roi_multiplier: 8.4,
  conversion_rate: 0.59,
  heatmap: mockHeatmapData,
}
