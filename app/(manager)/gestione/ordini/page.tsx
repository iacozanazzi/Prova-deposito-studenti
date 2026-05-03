// app/(manager)/gestione/ordini/page.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import Link from 'next/link'
import { OrdersBulkList } from '@/components/manager/OrdersBulkList'
import { ExportCsvButton } from '@/components/manager/ExportCsvButton'
import { resolveCityId } from '@/lib/utils/city-resolver'

export default async function OrdiniManagerPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; city?: string }>
}) {
  const { status, city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-900">Tutti gli ordini</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()
  const cityParam = city ? `&city=${city}` : ''

  let query = admin
    .from('orders')
    .select(`
      id, status, total_price, created_at, manager_earnings,
      profiles!orders_student_id_fkey(full_name, phone),
      pickup_points(name),
      pickup_dates(date)
    `)
    .eq('city_id', cityId)
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data: orders } = await query

  const statuses = [
    { value: '', label: 'Tutti' },
    { value: 'booked', label: 'Prenotati' },
    { value: 'picked_up', label: 'Ritirati' },
    { value: 'in_storage', label: 'In deposito' },
    { value: 'out_for_delivery', label: 'In consegna' },
    { value: 'delivered', label: 'Consegnati' },
    { value: 'cancelled', label: 'Annullati' },
  ]

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tutti gli ordini</h1>
        <ExportCsvButton />
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map(({ value, label }) => (
          <Link
            key={value}
            href={value ? `/gestione/ordini?status=${value}${cityParam}` : `/gestione/ordini${city ? `?city=${city}` : ''}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              (status ?? '') === value
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <OrdersBulkList orders={orders ?? []} />
    </div>
  )
}
