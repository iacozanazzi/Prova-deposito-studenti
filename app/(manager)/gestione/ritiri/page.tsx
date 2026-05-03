import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { resolveCityId } from '@/lib/utils/city-resolver'
import { RititiClient } from './_components/RititiClient'
import type { PickupDate, PickupPoint } from '@/lib/supabase/types'

type PickupDateWithPoint = PickupDate & { pickup_points: { name: string } }

export default async function RititiPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>
}) {
  const { city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-2xl">
          <h1 className="text-2xl font-bold text-gray-900">Date di ritiro</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()

  const { data: points } = await admin
    .from('pickup_points')
    .select('*')
    .eq('city_id', cityId)
    .eq('is_active', true)
    .order('name')

  const pointIds = (points ?? []).map(p => p.id)
  const { data: dates } = pointIds.length > 0
    ? await admin
        .from('pickup_dates')
        .select('*, pickup_points(name)')
        .in('pickup_point_id', pointIds)
        .order('date')
    : { data: [] }

  return (
    <RititiClient
      initialPoints={(points ?? []) as PickupPoint[]}
      initialDates={(dates ?? []) as PickupDateWithPoint[]}
    />
  )
}
