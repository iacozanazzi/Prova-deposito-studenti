'use server'

import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'

const _fetchCities = unstable_cache(
  async () => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('cities')
      .select('id, name, slug, is_active')
      .eq('is_active', true)
      .order('name')
    return data ?? []
  },
  ['public-cities'],
  { revalidate: 3600, tags: ['cities'] }
)

export async function getCities() {
  return _fetchCities()
}

const _fetchCityBySlug = unstable_cache(
  async (slug: string) => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('cities')
      .select('id, name, slug, is_active')
      .eq('slug', slug)
      .eq('is_active', true)
      .single()
    return data ?? null
  },
  ['public-city-by-slug'],
  { revalidate: 3600, tags: ['cities'] }
)

export async function getCityBySlug(slug: string) {
  return _fetchCityBySlug(slug)
}

const _fetchPickupPoints = unstable_cache(
  async (cityId: string) => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('pickup_points')
      .select('id, city_id, name, address, notes, is_active')
      .eq('city_id', cityId)
      .eq('is_active', true)
      .order('name')
    return data ?? []
  },
  ['public-pickup-points'],
  { revalidate: 1800, tags: ['pickup-points'] }
)

export async function getPickupPoints(cityId: string) {
  return _fetchPickupPoints(cityId)
}

const _fetchPickupDates = unstable_cache(
  async (pickupPointId: string) => {
    const supabase = createAdminClient()
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('pickup_dates')
      .select('id, pickup_point_id, date, time_slot_start, time_slot_end, max_capacity, booked_count, is_active')
      .eq('pickup_point_id', pickupPointId)
      .eq('is_active', true)
      .gte('date', today)
      .order('date')
    return data ?? []
  },
  ['public-pickup-dates'],
  { revalidate: 300, tags: ['pickup-dates'] }
)

export async function getPickupDates(pickupPointId: string) {
  return _fetchPickupDates(pickupPointId)
}
