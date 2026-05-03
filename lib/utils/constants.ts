import type { BoxSize, OrderStatus, PaymentMethod } from '@/lib/supabase/types'

// Box sizes with pricing
export const BOX_SIZES: Record<
  BoxSize,
  {
    label: string
    dimensions: string
    price: number
    managerEarnings: number
    description: string
    popular?: boolean
  }
> = {
  small: {
    label: 'Small',
    dimensions: '40×30×30 cm',
    price: 24,
    managerEarnings: 12,
    description: 'Libri, quaderni, vestiti leggeri',
  },
  medium: {
    label: 'Medium',
    dimensions: '60×40×40 cm',
    price: 39,
    managerEarnings: 27,
    description: 'Pentole, lenzuola, vestiti invernali',
    popular: true,
  },
  large: {
    label: 'Large',
    dimensions: '80×50×40 cm',
    price: 54,
    managerEarnings: 42,
    description: 'Coperte, piccoli elettrodomestici, zaini grandi',
  },
}

// Order status labels and colors
export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; bgColor: string; description: string }
> = {
  booked: {
    label: 'Prenotato',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
    description: 'Prenotazione confermata, in attesa del ritiro',
  },
  picked_up: {
    label: 'Ritirato',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
    description: 'Le scatole sono state ritirate dal punto di raccolta',
  },
  in_storage: {
    label: 'In deposito',
    color: 'text-orange-800',
    bgColor: 'bg-orange-100',
    description: 'Le scatole sono conservate nel magazzino',
  },
  out_for_delivery: {
    label: 'In consegna',
    color: 'text-purple-800',
    bgColor: 'bg-purple-100',
    description: 'Il manager sta effettuando la consegna',
  },
  delivered: {
    label: 'Consegnato',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
    description: 'Le scatole sono state consegnate',
  },
  cancelled: {
    label: 'Annullato',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    description: 'Ordine annullato',
  },
}

// Valid status transitions (manager)
export const MANAGER_STATUS_TRANSITIONS: Partial<Record<OrderStatus, OrderStatus>> = {
  booked: 'picked_up',
  picked_up: 'in_storage',
  in_storage: 'out_for_delivery',
  out_for_delivery: 'delivered',
}

export const MANAGER_TRANSITION_LABELS: Partial<Record<OrderStatus, string>> = {
  booked: 'Conferma ritiro',
  picked_up: 'Metti in deposito',
  in_storage: 'Inizia consegna',
  out_for_delivery: 'Conferma consegna',
}

// Reverse transitions — for correcting mistakes (no student notification)
export const MANAGER_REVERSE_TRANSITIONS: Partial<Record<OrderStatus, OrderStatus>> = {
  picked_up: 'booked',
  in_storage: 'picked_up',
  out_for_delivery: 'in_storage',
  // delivered: not reversible (cash payment already made)
}

export const MANAGER_REVERSE_LABELS: Partial<Record<OrderStatus, string>> = {
  picked_up: 'Torna a "Prenotato"',
  in_storage: 'Torna a "Ritirato"',
  out_for_delivery: 'Torna in deposito',
}

export const ROUTES = {
  home: '/',
  comeFunziona: '/come-funziona',
  prezzi: '/prezzi',
  login: '/login',
  registrati: '/registrati',
  callback: '/auth/callback',
  // Student
  dashboard: '/dashboard',
  prenota: '/prenota',
  ordini: '/ordini',
  profilo: '/profilo',
  // Manager
  gestione: '/gestione',
  gestioneOrdini: '/gestione/ordini',
  gestioneRitiri: '/gestione/ritiri',
  gestioneConsegne: '/gestione/consegne',
  gestioneRiepilogo: '/gestione/riepilogo',
  gestioneScanner: '/gestione/scanner',
  gestionePagamenti: '/gestione/admin/pagamenti',
  // Admin
  admin: '/admin',
  adminCitta: '/admin/citta',
  adminManager: '/admin/manager',
  adminSconti: '/admin/sconti',
  adminAnalytics: '/admin/analytics',
} as const

export function getDashboardRoute(role: string | null): string {
  switch (role) {
    case 'admin': return ROUTES.admin
    case 'manager': return ROUTES.gestione
    default: return ROUTES.dashboard
  }
}

export const PAYMENT_METHOD_CONFIG: Record<PaymentMethod, { label: string }> = {
  cash: { label: 'Contanti' },
  bank_transfer: { label: 'Bonifico' },
  paypal: { label: 'PayPal' },
  satispay: { label: 'Satispay' },
  other: { label: 'Altro' },
}
