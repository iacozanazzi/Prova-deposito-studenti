import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { headers } from 'next/headers'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { OrderStatusTimeline } from '@/components/orders/OrderStatusTimeline'
import { MessageThread } from '@/components/orders/MessageThread'
import { StatusUpdateButton } from '@/components/manager/StatusUpdateButton'
import { formatItalianDate, formatItalianDateTime } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { BOX_SIZES, PAYMENT_METHOD_CONFIG } from '@/lib/utils/constants'
import { ChevronLeft, Phone } from 'lucide-react'
import type { OrderStatus, BoxSize, PaymentMethod } from '@/lib/supabase/types'
import { MarkPaidDialog } from '@/components/manager/MarkPaidDialog'
import { UnmarkPaidButton } from '@/components/manager/UnmarkPaidButton'
import { PrintLabelsButton } from '@/components/orders/PrintLabelsButton'
import { ManagerNotesForm } from '@/components/manager/ManagerNotesForm'
import { MarkMessagesRead } from '@/components/manager/MarkMessagesRead'

export default async function ManagerOrderDetailPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''
  if (role !== 'manager' && role !== 'admin') redirect('/dashboard')

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      profiles!orders_student_id_fkey(full_name, phone, id),
      paid_by_profile:profiles!orders_paid_by_fkey(full_name),
      cities(name),
      pickup_points(name, address),
      pickup_dates(date, time_slot_start, time_slot_end),
      delivery_dates(date),
      order_items(box_size, quantity, unit_price, unit_manager_earnings),
      order_status_history(*)
    `)
    .eq('id', orderId)
    .single()

  if (!order) notFound()

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at')

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <MarkMessagesRead orderId={orderId} />
      <div className="flex items-center gap-3">
        <Link href="/gestione/ordini" className="text-gray-400 hover:text-gray-700">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {order.profiles?.full_name}
          </h1>
          <p className="text-xs text-gray-400">#{order.id.slice(0, 8).toUpperCase()}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <OrderStatusBadge status={order.status as OrderStatus} />
        </div>
      </div>

      {/* Student contact */}
      {order.profiles?.phone && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4 flex items-center gap-3">
            <Phone className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-xs text-blue-500">Telefono studente</p>
              <p className="font-semibold text-blue-900">{order.profiles.phone}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action button */}
      <StatusUpdateButton orderId={order.id} currentStatus={order.status as OrderStatus} />

      {/* Print labels */}
      {order.status !== 'cancelled' && (
        <PrintLabelsButton
          orderId={order.id}
          studentName={order.profiles?.full_name ?? 'Studente'}
          pickupPointName={order.pickup_points?.name ?? ''}
          items={(order.order_items ?? []).map((item) => ({
            boxSize: item.box_size as BoxSize,
            quantity: item.quantity,
          }))}
        />
      )}

      {/* Status timeline */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Stato pacco</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderStatusTimeline
            currentStatus={order.status as OrderStatus}
            history={order.order_status_history ?? []}
          />
        </CardContent>
      </Card>

      {/* Order details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Dettagli</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <Row label="Punto raccolta" value={`${order.pickup_points?.name}\n${order.pickup_points?.address}`} />
          <Row label="Data ritiro" value={order.pickup_dates?.date ? formatItalianDate(order.pickup_dates.date) : '—'} />
          {order.delivery_dates?.date && <Row label="Data consegna" value={formatItalianDate(order.delivery_dates.date)} />}
          {order.student_notes && <Row label="Note studente" value={order.student_notes} />}
        </CardContent>
      </Card>

      {/* Manager notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Note interne</CardTitle>
        </CardHeader>
        <CardContent>
          <ManagerNotesForm orderId={order.id} initialNotes={order.manager_notes} />
        </CardContent>
      </Card>

      {/* Boxes + earnings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Scatole e guadagno</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          {(order.order_items ?? []).map((item, i) => (
            <div key={i} className="flex justify-between items-center">
              <span className="text-gray-600">
                {item.quantity}× {BOX_SIZES[item.box_size as BoxSize].label}
              </span>
              <div className="text-right">
                <span className="font-medium">{formatPrice(item.unit_price * item.quantity)}</span>
                <span className="text-xs text-green-600 ml-2">+{formatPrice(item.unit_manager_earnings * item.quantity)}</span>
              </div>
            </div>
          ))}
          <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2 mt-1">
            <span>Totale cliente</span>
            <span>{formatPrice(order.total_price)}</span>
          </div>
          <div className="flex justify-between text-green-700 font-semibold">
            <span>Tuo guadagno lordo</span>
            <span>{formatPrice(order.manager_earnings)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Payment card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Pagamento</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          {order.paid_at ? (
            <>
              <Row label="Data pagamento" value={formatItalianDateTime(order.paid_at)} />
              <div className="flex gap-4">
                <span className="text-gray-400 w-32 shrink-0">Modalità</span>
                <span className="text-gray-800 font-medium">
                  {PAYMENT_METHOD_CONFIG[order.payment_method as PaymentMethod]?.label ?? order.payment_method}
                </span>
              </div>
              {order.payment_notes && (
                <Row label="Note" value={order.payment_notes} />
              )}
              {(() => {
                const paidByName = order.paid_by_profile &&
                  typeof order.paid_by_profile === 'object' &&
                  !Array.isArray(order.paid_by_profile)
                  ? (order.paid_by_profile as { full_name: string }).full_name
                  : null
                return paidByName ? <Row label="Registrato da" value={paidByName} /> : null
              })()}
              <div className="pt-1">
                <UnmarkPaidButton orderId={order.id} />
              </div>
            </>
          ) : (order.status === 'out_for_delivery' || order.status === 'delivered') ? (
            <MarkPaidDialog orderId={order.id} totalPrice={order.total_price} />
          ) : (
            <p className="text-muted-foreground text-sm">
              Il pagamento può essere registrato quando l&apos;ordine è in consegna o consegnato.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Messages */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Chat con lo studente</CardTitle>
        </CardHeader>
        <CardContent>
          <MessageThread
            messages={messages ?? []}
            currentUserId={user.id}
            orderId={order.id}
          />
        </CardContent>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <span className="text-gray-400 w-32 shrink-0">{label}</span>
      <span className="text-gray-800 font-medium whitespace-pre-line">{value}</span>
    </div>
  )
}
