'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath, revalidateTag } from 'next/cache'

async function requireManagerOrAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager' && profile?.role !== 'admin')
    throw new Error('Permesso negato')

  return { role: profile.role, cityId: profile.city_id }
}

export async function createPickupDate(data: {
  pickupPointId: string
  date: string
  timeSlotStart: string
  timeSlotEnd: string
  maxCapacity: number
}) {
  const { role, cityId } = await requireManagerOrAdmin()
  const admin = createAdminClient()

  const { data: point } = await admin
    .from('pickup_points')
    .select('city_id')
    .eq('id', data.pickupPointId)
    .single()

  if (!point) throw new Error('Punto di raccolta non trovato')
  if (role === 'manager' && point.city_id !== cityId)
    throw new Error('Permesso negato')

  const { error } = await admin.from('pickup_dates').insert({
    pickup_point_id: data.pickupPointId,
    date: data.date,
    time_slot_start: data.timeSlotStart,
    time_slot_end: data.timeSlotEnd,
    max_capacity: data.maxCapacity,
  })

  if (error) throw new Error(error.message)
  revalidateTag('pickup-dates')
  revalidatePath('/gestione/ritiri')
}

export async function deletePickupDate(id: string) {
  await requireManagerOrAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('pickup_dates').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidateTag('pickup-dates')
  revalidatePath('/gestione/ritiri')
}

export async function createDeliveryDate(data: {
  cityId: string
  date: string
  notes: string
}) {
  const { role, cityId: callerCityId } = await requireManagerOrAdmin()
  const admin = createAdminClient()

  if (role === 'manager' && callerCityId !== data.cityId)
    throw new Error('Permesso negato')

  const { error } = await admin.from('delivery_dates').insert({
    city_id: data.cityId,
    date: data.date,
    notes: data.notes || null,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/gestione/consegne')
}

export async function deleteDeliveryDate(id: string) {
  await requireManagerOrAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('delivery_dates').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/gestione/consegne')
}
