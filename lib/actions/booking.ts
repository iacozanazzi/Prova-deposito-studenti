'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { BOX_SIZES } from '@/lib/utils/constants'
import type { BoxSize } from '@/lib/supabase/types'

interface CreateOrderInput {
  cityId: string
  pickupPointId: string
  pickupDateId: string
  deliveryDateId: string | null
  discountCodeId: string | null
  discountAmount: number
  totalPrice: number
  managerEarnings: number
  studentNotes: string
  boxes: { small: number; medium: number; large: number }
}

export async function createOrder(input: CreateOrderInput) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  // Build items array for RPC
  const items = (Object.entries(input.boxes) as [BoxSize, number][])
    .filter(([, qty]) => qty > 0)
    .map(([size, qty]) => ({
      box_size: size,
      quantity: qty,
      unit_price: BOX_SIZES[size].price,
      unit_manager_earnings: BOX_SIZES[size].managerEarnings,
    }))

  if (items.length === 0) throw new Error('Nessuna scatola selezionata')

  const { data: orderId, error } = await supabase.rpc('create_order', {
    p_student_id: user.id,
    p_city_id: input.cityId,
    p_pickup_point_id: input.pickupPointId,
    p_pickup_date_id: input.pickupDateId,
    p_delivery_date_id: input.deliveryDateId ?? null,
    p_discount_code_id: input.discountCodeId ?? null,
    p_total_price: input.totalPrice,
    p_manager_earnings: input.managerEarnings,
    p_discount_amount: input.discountAmount,
    p_student_notes: input.studentNotes || null,
    p_items: items,
  })

  if (error) {
    if (error.message.includes('pickup_date_full')) {
      throw new Error('Data di ritiro al completo. Scegli un\'altra data.')
    }
    throw new Error('Errore durante la prenotazione. Riprova.')
  }

  if (!orderId) {
    throw new Error('Ordine creato ma identificativo non disponibile. Controlla la sezione ordini.')
  }

  revalidatePath('/ordini')
  revalidatePath('/dashboard')
  redirect(`/ordini?nuovo=1&orderId=${orderId}`)
}
