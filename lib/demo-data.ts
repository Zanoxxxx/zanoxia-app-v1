/**
 * Données de démonstration — La Table du Marché · Lyon 69002
 * Utilisées exclusivement dans le mode démo (sans compte).
 */

export const DEMO_RESTAURANT = {
  name: 'La Table du Marché',
  type: 'Brasserie française',
  city: 'Lyon 69002',
  agentName: 'Léa',
  phone: '04 72 00 00 00',
}

export const DEMO_STATS = {
  calls_today: 31,
  ai_handled: 28,
  reservations_today: 14,
  revenue_estimated: 1240,
  time_saved_minutes: 47,
  calls_this_month: 187,
  calls_included: 200,
}

export const DEMO_CALL_LOG = [
  {
    id: 'cl-1',
    caller: 'Marie D.',
    duration: '1 min 42 s',
    outcome: 'reservation_created' as const,
    summary: 'Réservation pour 4 personnes vendredi à 20h30.',
    time: '21:14',
  },
  {
    id: 'cl-2',
    caller: 'Thomas B.',
    duration: '0 min 58 s',
    outcome: 'info_provided' as const,
    summary: 'Demande d\'information sur les horaires du dimanche.',
    time: '20:51',
  },
  {
    id: 'cl-3',
    caller: 'Sophie M.',
    duration: '2 min 05 s',
    outcome: 'reservation_created' as const,
    summary: 'Table pour 2 samedi soir à 19h, allergie aux noix signalée.',
    time: '20:28',
  },
  {
    id: 'cl-4',
    caller: 'Jean-Pierre L.',
    duration: '3 min 17 s',
    outcome: 'transferred' as const,
    summary: 'Demande de privatisation — transféré au restaurant.',
    time: '19:55',
  },
  {
    id: 'cl-5',
    caller: 'Amina K.',
    duration: '1 min 23 s',
    outcome: 'reservation_created' as const,
    summary: 'Réservation anniversaire pour 8 personnes dimanche midi.',
    time: '19:32',
  },
  {
    id: 'cl-6',
    caller: 'Numéro inconnu',
    duration: '0 min 31 s',
    outcome: 'info_provided' as const,
    summary: 'Adresse et accès PMR communiqués.',
    time: '18:47',
  },
]

export const DEMO_RESERVATIONS = [
  {
    id: 'r-1',
    customer_name: 'Marie Dupont',
    party_size: 4,
    reservation_time: '20:30',
    reservation_date: new Date().toISOString().split('T')[0],
    status: 'confirmed' as const,
    source: 'agent' as const,
    notes: null,
  },
  {
    id: 'r-2',
    customer_name: 'Sophie Martin',
    party_size: 2,
    reservation_time: '19:00',
    reservation_date: new Date().toISOString().split('T')[0],
    status: 'confirmed' as const,
    source: 'agent' as const,
    notes: 'Allergie aux noix',
  },
  {
    id: 'r-3',
    customer_name: 'Amina Karim',
    party_size: 8,
    reservation_time: '12:00',
    reservation_date: (() => {
      const d = new Date()
      d.setDate(d.getDate() + 2)
      return d.toISOString().split('T')[0]
    })(),
    status: 'confirmed' as const,
    source: 'agent' as const,
    notes: 'Anniversaire, prévoir une bougie',
  },
  {
    id: 'r-4',
    customer_name: 'Nicolas Bernard',
    party_size: 3,
    reservation_time: '12:30',
    reservation_date: new Date().toISOString().split('T')[0],
    status: 'pending' as const,
    source: 'manual' as const,
    notes: null,
  },
  {
    id: 'r-5',
    customer_name: 'Élise Fontaine',
    party_size: 6,
    reservation_time: '21:00',
    reservation_date: new Date().toISOString().split('T')[0],
    status: 'confirmed' as const,
    source: 'agent' as const,
    notes: 'Vin de Bourgogne à prévoir',
  },
]

export const DEMO_LIVE_CALL = {
  callerName: 'Claire M.',
  transcript: 'Bonsoir, je voudrais réserver une table pour 3 personnes samedi soir, vers 20 heures si possible…',
  startDurationSeconds: 73,
}

export const DEMO_FOMO = {
  missedCalls: 11,
  lostRevenue: 968,
  averageTicket: 88,
  reservationsThisMonth: 12,
  monthlyRevenue: 1056,
}
