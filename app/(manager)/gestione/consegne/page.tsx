import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { resolveCityId } from '@/lib/utils/city-resolver'
import { ConsegneClient } from './_components/ConsegneClient'

export default async function ConsegnePage({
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
          <h1 className="text-2xl font-bold text-gray-900">Date di consegna</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()
  const [{ data: dates }, { data: orders }] = await Promise.all([
    admin
      .from('delivery_dates')
      .select('*')
      .eq('city_id', cityId)
      .order('date'),
    admin
      .from('orders')
      .select('delivery_date_id')
      .eq('city_id', cityId)
      .not('delivery_date_id', 'is', null)
      .neq('status', 'cancelled'),
  ])

  // Build a map: delivery_date_id → count
  const orderCountByDate: Record<string, number> = {}
  for (const o of orders ?? []) {
    if (o.delivery_date_id) {
      orderCountByDate[o.delivery_date_id] = (orderCountByDate[o.delivery_date_id] ?? 0) + 1
    }
  }

  return (
    <ConsegneClient
      cityId={cityId}
      initialDates={dates ?? []}
      orderCountByDate={orderCountByDate}
    />
  )
}
