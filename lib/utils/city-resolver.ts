// lib/utils/city-resolver.ts
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Resolves the city_id to use for manager-page queries.
 * - For manager: reads city_id from their profile (citySlug ignored).
 * - For admin: resolves city_id from the ?city= slug param.
 * Returns null if city cannot be resolved.
 */
export async function resolveCityId(
  userId: string,
  role: string,
  citySlug?: string
): Promise<string | null> {
  const admin = createAdminClient()

  if (role === 'admin') {
    if (!citySlug) return null
    const { data } = await admin
      .from('cities')
      .select('id')
      .eq('slug', citySlug)
      .eq('is_active', true)
      .single()
    return data?.id ?? null
  }

  // manager
  const { data } = await admin
    .from('profiles')
    .select('city_id')
    .eq('id', userId)
    .single()
  return data?.city_id ?? null
}
