'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { notifyNewMessage } from '@/lib/utils/email'

export async function sendMessage(orderId: string, body: string) {
  if (!body.trim()) throw new Error('Messaggio vuoto')

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const { error } = await supabase.from('messages').insert({
    order_id: orderId,
    sender_id: user.id,
    body: body.trim(),
  })

  if (error) throw new Error('Errore invio messaggio')

  revalidatePath(`/ordini/${orderId}`)
  revalidatePath(`/gestione/ordini/${orderId}`)

  // Notify the other participant — best-effort, non-blocking
  const admin = createAdminClient()

  const { data: senderProfile } = await admin
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  const { data: order } = await admin
    .from('orders')
    .select('student_id, city_id')
    .eq('id', orderId)
    .single()

  if (!order || !senderProfile) return

  const senderName = senderProfile.full_name ?? 'Deposito Studenti'

  if (senderProfile.role === 'manager') {
    // Sender = manager → notify student
    const { data: studentAuth } = await admin.auth.admin.getUserById(order.student_id)
    const { data: studentProfile } = await admin
      .from('profiles')
      .select('full_name')
      .eq('id', order.student_id)
      .single()
    if (studentAuth.user?.email) {
      notifyNewMessage({
        recipientEmail: studentAuth.user.email,
        recipientName: studentProfile?.full_name ?? 'Studente',
        senderName,
        orderId,
        messagePreview: body.trim(),
      })
    }
  } else {
    // Sender = student → notify manager of that city
    const { data: managerProfile } = await admin
      .from('profiles')
      .select('id, full_name')
      .eq('city_id', order.city_id)
      .eq('role', 'manager')
      .maybeSingle()
    if (managerProfile) {
      const { data: managerAuth } = await admin.auth.admin.getUserById(managerProfile.id)
      if (managerAuth.user?.email) {
        notifyNewMessage({
          recipientEmail: managerAuth.user.email,
          recipientName: managerProfile.full_name ?? 'Manager',
          senderName,
          orderId,
          messagePreview: body.trim(),
        })
      }
    }
  }
}

export async function markManagerMessagesRead(orderId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''
  if (role !== 'manager' && role !== 'admin') return

  await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('order_id', orderId)
    .neq('sender_id', user.id)
    .eq('is_read', false)

  revalidatePath(`/gestione/ordini/${orderId}`)
  revalidatePath('/gestione', 'layout')
}
