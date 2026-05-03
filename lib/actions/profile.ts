'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateProfile(fullName: string, phone: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const trimmedName = fullName.trim()
  if (!trimmedName) throw new Error('Il nome non può essere vuoto')

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: trimmedName,
      phone: phone.trim() || null,
    })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profilo')
}

export async function sendPasswordResetEmail() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) throw new Error('Non autenticato')

  const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/profilo`,
  })

  if (error) throw new Error(error.message)
}
