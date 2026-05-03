'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import type { OrderStatus, PaymentMethod } from '@/lib/supabase/types'
import { MANAGER_STATUS_TRANSITIONS, MANAGER_REVERSE_TRANSITIONS } from '@/lib/utils/constants'
import { notifyStatusChange } from '@/lib/utils/email'

export async function updateOrderStatus(orderId: string, newStatus: OrderStatus) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  const isManager = profile?.role === 'manager'
  const isAdmin = profile?.role === 'admin'
  if (!isManager && !isAdmin) throw new Error('Permesso negato')

  // Verify current status allows this transition
  const { data: order } = await supabase
    .from('orders')
    .select('status, city_id, student_id')
    .eq('id', orderId)
    .single()

  if (!order) throw new Error('Ordine non trovato')
  // Admin can act on any city; manager is restricted to their own city
  if (isManager && order.city_id !== profile.city_id) throw new Error('Permesso negato')

  const expectedNext = MANAGER_STATUS_TRANSITIONS[order.status as OrderStatus]
  if (expectedNext !== newStatus && newStatus !== 'cancelled') {
    throw new Error('Transizione di stato non valida')
  }

  const { error } = await supabase
    .from('orders')
    .update({ status: newStatus })
    .eq('id', orderId)

  if (error) throw new Error('Errore aggiornamento stato')

  revalidatePath('/gestione/ordini')
  revalidatePath(`/gestione/ordini/${orderId}`)
  revalidatePath(`/ordini/${orderId}`)

  // Notify student — best-effort, non-blocking
  const admin = createAdminClient()
  const { data: studentAuth } = await admin.auth.admin.getUserById(order.student_id)
  const { data: studentProfile } = await admin
    .from('profiles')
    .select('full_name')
    .eq('id', order.student_id)
    .single()
  if (studentAuth.user?.email) {
    notifyStatusChange({
      studentEmail: studentAuth.user.email,
      studentName: studentProfile?.full_name ?? 'Studente',
      orderId,
      newStatus,
    })
  }
}

export async function reverseOrderStatus(orderId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  const isManager = profile?.role === 'manager'
  const isAdmin = profile?.role === 'admin'
  if (!isManager && !isAdmin) throw new Error('Permesso negato')

  const { data: order } = await supabase
    .from('orders')
    .select('status, city_id')
    .eq('id', orderId)
    .single()

  if (!order) throw new Error('Ordine non trovato')
  if (isManager && order.city_id !== profile.city_id) throw new Error('Permesso negato')

  const prevStatus = MANAGER_REVERSE_TRANSITIONS[order.status as OrderStatus]
  if (!prevStatus) throw new Error('Questo stato non può essere invertito')

  const { error } = await supabase
    .from('orders')
    .update({ status: prevStatus })
    .eq('id', orderId)

  if (error) throw new Error('Errore aggiornamento stato')

  revalidatePath('/gestione/ordini')
  revalidatePath(`/gestione/ordini/${orderId}`)
  revalidatePath(`/ordini/${orderId}`)
  // No student notification — internal correction
}

export async function bulkUpdateOrderStatus(orderIds: string[], newStatus: OrderStatus) {
  if (!orderIds.length) return { updated: 0 }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  const isManager = profile?.role === 'manager'
  const isAdmin = profile?.role === 'admin'
  if (!isManager && !isAdmin) throw new Error('Permesso negato')

  // Fetch all target orders — admin sees all cities, manager filtered to own city
  const query = supabase
    .from('orders')
    .select('id, status, city_id')
    .in('id', orderIds)
  if (isManager) query.eq('city_id', profile.city_id!)
  const { data: orders } = await query

  if (!orders?.length) return { updated: 0 }

  const validIds = orders
    .filter(o => {
      if (newStatus === 'cancelled') return o.status !== 'delivered' && o.status !== 'cancelled'
      return MANAGER_STATUS_TRANSITIONS[o.status as OrderStatus] === newStatus
    })
    .map(o => o.id)

  if (!validIds.length) return { updated: 0 }

  const { error } = await supabase
    .from('orders')
    .update({ status: newStatus })
    .in('id', validIds)

  if (error) throw new Error('Errore aggiornamento stato')

  revalidatePath('/gestione/ordini')
  validIds.forEach(id => {
    revalidatePath(`/gestione/ordini/${id}`)
    revalidatePath(`/ordini/${id}`)
  })

  return { updated: validIds.length }
}

export async function updateManagerNotes(orderId: string, notes: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager') throw new Error('Permesso negato')

  const { error } = await supabase
    .from('orders')
    .update({ manager_notes: notes })
    .eq('id', orderId)

  if (error) throw new Error('Errore salvataggio note')

  revalidatePath(`/gestione/ordini/${orderId}`)
}

export async function cancelOrder(orderId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  // Student can cancel only if status=booked
  const { data: order } = await supabase
    .from('orders')
    .select('status, student_id, pickup_date_id')
    .eq('id', orderId)
    .single()

  // Fetch caller role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin'

  if (!order) throw new Error('Ordine non trovato')
  // Admin can cancel any order; student can only cancel their own
  if (!isAdmin && order.student_id !== user.id) throw new Error('Permesso negato')
  // Admin can cancel any status except already cancelled/delivered; student only 'booked'
  if (isAdmin) {
    if (order.status === 'cancelled') throw new Error('Ordine già annullato')
    if (order.status === 'delivered') throw new Error('Impossibile annullare un ordine consegnato')
  } else {
    if (order.status !== 'booked') throw new Error('Puoi annullare solo ordini con stato "Prenotato"')
  }

  const { error } = await supabase
    .from('orders')
    .update({ status: 'cancelled' })
    .eq('id', orderId)

  if (error) throw new Error('Errore annullamento')

  // Free up the slot
  if (order.pickup_date_id) {
    const admin = createAdminClient()
    const { data: slot } = await admin
      .from('pickup_dates')
      .select('booked_count')
      .eq('id', order.pickup_date_id)
      .single()
    if (slot && slot.booked_count > 0) {
      await admin
        .from('pickup_dates')
        .update({ booked_count: slot.booked_count - 1 })
        .eq('id', order.pickup_date_id)
    }
  }

  revalidatePath('/ordini')
  revalidatePath(`/ordini/${orderId}`)
}

const VALID_PAYMENT_METHODS: PaymentMethod[] = ['cash', 'bank_transfer', 'paypal', 'satispay', 'other']

export async function markOrderPaid(
  orderId: string,
  input: { paymentMethod: PaymentMethod; paymentNotes?: string }
): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non autenticato' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin'
  if (profile?.role !== 'manager' && !isAdmin) return { error: 'Permesso negato' }

  const { data: order } = await supabase
    .from('orders')
    .select('status, city_id, paid_at')
    .eq('id', orderId)
    .single()

  if (!order) return { error: 'Ordine non trovato' }
  if (!isAdmin && order.city_id !== profile.city_id) return { error: 'Permesso negato' }

  const allowedStatuses: OrderStatus[] = ['out_for_delivery', 'delivered']
  if (!allowedStatuses.includes(order.status as OrderStatus)) {
    return { error: 'Il pagamento può essere registrato solo per ordini in consegna o consegnati' }
  }

  if (order.paid_at !== null) return { error: 'Ordine già contrassegnato come pagato' }

  if (!VALID_PAYMENT_METHODS.includes(input.paymentMethod)) {
    return { error: 'Metodo di pagamento non valido' }
  }

  const { error } = await supabase
    .from('orders')
    .update({
      paid_at: new Date().toISOString(),
      payment_method: input.paymentMethod,
      payment_notes: input.paymentNotes ?? null,
      paid_by: user.id,
    })
    .eq('id', orderId)

  if (error) return { error: 'Errore registrazione pagamento' }

  revalidatePath(`/gestione/ordini/${orderId}`)
  revalidatePath('/gestione/riepilogo')
  revalidatePath('/gestione/admin/pagamenti')

  return {}
}

export async function unmarkOrderPaid(orderId: string): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non autenticato' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin'
  if (profile?.role !== 'manager' && !isAdmin) return { error: 'Permesso negato' }

  const { data: order } = await supabase
    .from('orders')
    .select('city_id, paid_at')
    .eq('id', orderId)
    .single()

  if (!order) return { error: 'Ordine non trovato' }
  if (!isAdmin && order.city_id !== profile.city_id) return { error: 'Permesso negato' }
  if (order.paid_at === null) return { error: 'Ordine non risulta pagato' }

  const { error } = await supabase
    .from('orders')
    .update({
      paid_at: null,
      payment_method: null,
      payment_notes: null,
      paid_by: null,
    })
    .eq('id', orderId)

  if (error) return { error: 'Errore annullamento pagamento' }

  revalidatePath(`/gestione/ordini/${orderId}`)
  revalidatePath('/gestione/riepilogo')
  revalidatePath('/gestione/admin/pagamenti')

  return {}
}
