'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { OrderStatus } from '@/lib/supabase/types'

export async function assignDeliveryDate(
  orderId: string,
  deliveryDateId: string
): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non autenticato' }

  // Fetch order — RLS ensures student sees only own orders
  const { data: order } = await supabase
    .from('orders')
    .select('student_id, city_id, delivery_date_id, status')
    .eq('id', orderId)
    .single()

  if (!order) return { error: 'Ordine non trovato' }
  if (order.student_id !== user.id) return { error: 'Permesso negato' }
  if (order.delivery_date_id !== null) return { error: 'Data di consegna già assegnata' }

  const allowedStatuses: OrderStatus[] = ['booked', 'picked_up', 'in_storage']
  if (!allowedStatuses.includes(order.status as OrderStatus)) {
    return { error: 'Non è possibile assegnare una data di consegna in questo stato' }
  }

  // Verify delivery date belongs to same city and is active
  const { data: deliveryDate } = await supabase
    .from('delivery_dates')
    .select('id, city_id, is_active, date')
    .eq('id', deliveryDateId)
    .single()

  if (!deliveryDate) return { error: 'Data di consegna non trovata' }
  if (!deliveryDate.is_active) return { error: 'Data di consegna non disponibile' }
  if (deliveryDate.city_id !== order.city_id) return { error: 'Data di consegna non valida per questa città' }

  const today = new Date().toISOString().split('T')[0]
  if (deliveryDate.date < today) {
    return { error: 'La data di consegna selezionata non è più disponibile' }
  }

  const { error } = await supabase
    .from('orders')
    .update({ delivery_date_id: deliveryDateId })
    .eq('id', orderId)

  if (error) return { error: 'Errore aggiornamento data di consegna' }

  revalidatePath('/dashboard')
  revalidatePath('/ordini')
  revalidatePath(`/ordini/${orderId}`)

  return {}
}

export async function changeDeliveryDate(
  orderId: string,
  deliveryDateId: string
): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non autenticato' }

  // Fetch order — RLS ensures student sees only own orders
  const { data: order } = await supabase
    .from('orders')
    .select('student_id, city_id, delivery_date_id, status')
    .eq('id', orderId)
    .single()

  if (!order) return { error: 'Ordine non trovato' }
  if (order.student_id !== user.id) return { error: 'Permesso negato' }
  if (order.delivery_date_id === null) return { error: 'Nessuna data di consegna assegnata' }

  const blockedStatuses: OrderStatus[] = ['out_for_delivery', 'delivered', 'cancelled']
  if (blockedStatuses.includes(order.status as OrderStatus)) {
    return { error: 'Non è possibile modificare la data di consegna in questo stato' }
  }

  // Verify delivery date belongs to same city and is active
  const { data: deliveryDate } = await supabase
    .from('delivery_dates')
    .select('id, city_id, is_active, date')
    .eq('id', deliveryDateId)
    .single()

  if (!deliveryDate) return { error: 'Data di consegna non trovata' }
  if (!deliveryDate.is_active) return { error: 'Data di consegna non disponibile' }
  if (deliveryDate.city_id !== order.city_id) return { error: 'Data di consegna non valida per questa città' }

  const today = new Date().toISOString().split('T')[0]
  if (deliveryDate.date < today) {
    return { error: 'La data di consegna selezionata non è più disponibile' }
  }

  const { error } = await supabase
    .from('orders')
    .update({ delivery_date_id: deliveryDateId })
    .eq('id', orderId)

  if (error) return { error: 'Errore aggiornamento data di consegna' }

  revalidatePath('/dashboard')
  revalidatePath('/ordini')
  revalidatePath(`/ordini/${orderId}`)

  return {}
}
