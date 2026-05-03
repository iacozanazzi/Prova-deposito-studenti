import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { formatPrice } from '@/lib/utils/pricing'
import { formatItalianDateTime } from '@/lib/utils/dates'
import { PAYMENT_METHOD_CONFIG } from '@/lib/utils/constants'
import { resolveCityId } from '@/lib/utils/city-resolver'
import type { PaymentMethod } from '@/lib/supabase/types'
import { PagamentiCsvButton } from './_components/PagamentiCsvButton'

export default async function PagamentiPage({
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

  if (role !== 'manager' && role !== 'admin') redirect('/login')

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-900">Pagamenti</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()

  const { data: rawOrders } = await admin
    .from('orders')
    .select(`
      id, total_price, paid_at, payment_method, payment_notes,
      student:profiles!orders_student_id_fkey(full_name),
      paid_by_profile:profiles!orders_paid_by_fkey(full_name)
    `)
    .eq('city_id', cityId)
    .not('paid_at', 'is', null)
    .order('paid_at', { ascending: false })

  const orders = (rawOrders ?? []).map((o) => {
    const studentName = Array.isArray(o.student)
      ? (o.student[0]?.full_name ?? '—')
      : ((o.student as { full_name: string } | null)?.full_name ?? '—')

    const paidByName = Array.isArray(o.paid_by_profile)
      ? (o.paid_by_profile[0]?.full_name ?? '—')
      : ((o.paid_by_profile as { full_name: string } | null)?.full_name ?? '—')

    const methodLabel =
      PAYMENT_METHOD_CONFIG[o.payment_method as PaymentMethod]?.label ??
      (o.payment_method ?? '—')

    return {
      id: o.id as string,
      total_price: o.total_price as number,
      paid_at: o.paid_at as string,
      paidAtFormatted: formatItalianDateTime(o.paid_at as string),
      payment_method: o.payment_method as string,
      payment_notes: o.payment_notes as string | null,
      studentName,
      paidByName,
      methodLabel,
    }
  })

  const totalIncassato = orders.reduce((s, o) => s + o.total_price, 0)

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pagamenti</h1>
          <p className="text-gray-400 text-sm">Ordini con pagamento registrato</p>
        </div>
        <PagamentiCsvButton orders={orders} />
      </div>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-gray-400">
          Nessun pagamento registrato ancora.
        </div>
      ) : (
        <>
          <div className="rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Data pagamento</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Studente</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Ordine #</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Importo</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Modalità</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Note</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Registrato da</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {formatItalianDateTime(o.paid_at)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{o.studentName}</td>
                      <td className="px-4 py-3 text-gray-500 font-mono">
                        {o.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-900">
                        {formatPrice(o.total_price)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          {o.methodLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">
                        {o.payment_notes ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{o.paidByName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="rounded-lg bg-gray-50 border px-6 py-3 flex items-center gap-3">
              <span className="text-sm text-gray-600">Totale incassato:</span>
              <span className="text-lg font-bold text-green-700">{formatPrice(totalIncassato)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
