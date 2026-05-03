'use server'

import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Sets app_metadata.role = 'student' for a newly registered user.
 * Called from the registration client component after signUp().
 * Uses admin client to write app_metadata (not accessible from browser client).
 */
export async function setInitialRole(userId: string) {
  try {
    const admin = createAdminClient()
    const { error } = await admin.auth.admin.updateUserById(userId, {
      app_metadata: { role: 'student' },
    })
    if (error) {
      console.warn('setInitialRole warning:', error.message)
    }
  } catch (e) {
    // Non-fatal: middleware falls back to 'student' for missing app_metadata.
    console.warn('setInitialRole exception:', e)
  }
}
