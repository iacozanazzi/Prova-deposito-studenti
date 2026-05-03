import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { OrderStatusTimeline } from '@/components/orders/OrderStatusTimeline'
import { MessageThread } from '@/components/orders/MessageThread'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { cancelOrder } from '@/lib/actions/orders'
import { formatItalianDate } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { BOX_SIZES } from '@/lib/utils/constants'
import { ChevronLeft, Wallet, PartyPopper } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PrintLabelsButton } from '@/components/orders/PrintLabelsButton'
import { DeliveryDateSelector } from './_components/DeliveryDateSelector'
import type {
  BoxSize,
  DeliveryDate,
  Message,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
  PickupDate,
  PickupPoint,
} from '@/lib/supabase/types'

type PickupPointPreview = Pick<PickupPoint, 'name' | 'address'>
type PickupDatePreview = Pick<PickupDate, 'date' | 'time_slot_start' | 'time_slot_end'>
type DeliveryDatePreview = Pick<DeliveryDate, 'date'>
type DeliveryDateOption = Pick<DeliveryDate, 'id' | 'date' | 'notes'>
type OrderItemPreview = Pick<OrderItem, 'box_size' | 'quantity' | 'unit_price'>

const STATUSES_ALLOWING_DELIVERY_SELECTION: OrderStatus[] = ['booked', 'picked_up', 'in_storage']
const STATUSES_BLOCKING_DELIVERY_CHANGE: OrderStatus[] = ['out_for_delivery', 'delivered', 'cancelled']

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>
  searchParams: Promise<{ nuovo?: string }>
}) {
  const { orderId } = await params
  const { nuovo } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const studentName = (user.user_metadata?.full_name as string) ?? 'Studente'

  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .eq('student_id', user.id)
    .maybeSingle()

  if (!order) redirect('/ordini')

  const needsDeliveryDates =
    !order.delivery_date_id &&
    STATUSES_ALLOWING_DELIVERY_SELECTION.includes(order.status as OrderStatus)

  const today = new Date().toISOString().slice(0, 10)

  const [
    pickupPointResult,
    pickupDateResult,
    deliveryDateResult,
    orderItemsResult,
    historyResult,
    messagesResult,
    availableDeliveryDatesResult,
  ] = await Promise.all([
    supabase
      .from('pickup_points')
      .select('name, address')
      .eq('id', order.pickup_point_id)
      .maybeSingle(),
    supabase
      .from('pickup_dates')
      .select('date, time_slot_start, time_slot_end')
      .eq('id', order.pickup_date_id)
      .maybeSingle(),
    order.delivery_date_id
      ? supabase
          .from('delivery_dates')
          .select('date')
          .eq('id', order.delivery_date_id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase
      .from('order_items')
      .select('box_size, quantity, unit_price')
      .eq('order_id', orderId)
      .order('id'),
    supabase
      .from('order_status_history')
      .select('*')
      .eq('order_id', orderId)
      .order('changed_at'),
    supabase
      .from('messages')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at'),
    // Fetch available delivery dates when:
    // - no delivery date set and status allows selection, OR
    // - delivery date set but status allows changing (for the "Cambia data" flow)
    (needsDeliveryDates || (!!order.delivery_date_id && !STATUSES_BLOCKING_DELIVERY_CHANGE.includes(order.status as OrderStatus)))
      ? supabase
          .from('delivery_dates')
          .select('id, date, notes')
          .eq('city_id', order.city_id)
          .eq('is_active', true)
          .gte('date', today)
          .order('date', { ascending: true })
      : Promise.resolve({ data: [] as DeliveryDateOption[], error: null }),
  ])

  const pickupPoint = pickupPointResult.data as PickupPointPreview | null
  const pickupDate = pickupDateResult.data as PickupDatePreview | null
  const deliveryDate = deliveryDateResult.data as DeliveryDatePreview | null
  const orderItems = (orderItemsResult.data ?? []) as OrderItemPreview[]
  const history = (historyResult.data ?? []) as OrderStatusHistory[]
  const messages = (messagesResult.data ?? []) as Message[]
  const availableDeliveryDates = (availableDeliveryDatesResult.data ?? []) as DeliveryDateOption[]
  const isNew = nuovo === '1'
  const subtotal = orderItems.reduce((s, i) => s + i.unit_price * i.quantity, 0)

  const canChangeDelivery = !STATUSES_BLOCKING_DELIVERY_CHANGE.includes(order.status as OrderStatus)

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-3 md:gap-4">
        <Link href="/ordini" className="mt-1 text-gray-400 hover:text-gray-700 shrink-0">
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl md:text-3xl font-bold text-gray-900">Dettaglio ordine</h1>
          <p className="text-xs md:text-sm text-gray-500 mt-0.5 md:mt-1 truncate">
            #{order.id.slice(0, 8).toUpperCase()} · Ordinato il {formatItalianDate(order.created_at)}
          </p>
        </div>
        <div className="shrink-0 mt-1">
          <OrderStatusBadge status={order.status as OrderStatus} />
        </div>
      </div>

      {isNew && order.status !== 'cancelled' ? (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 md:p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center shrink-0">
              <PartyPopper className="w-4 h-4 text-white" />
            </div>
            <p className="font-semibold text-green-800">Prenotazione confermata!</p>
          </div>

          <ol className="flex flex-col gap-3">
            {[
              {
                label: 'Stampa le etichette e incollane una su ogni scatola',
                sub: 'Il manager scannerizza il QR al momento del ritiro',
              },
              { label: 'Sigilla ogni scatola con nastro adesivo' },
              { label: 'Porta le scatole al punto di raccolta il giorno concordato' },
              { label: 'Paghi alla riconsegna a settembre' },
            ].map((step, i) => (
              <li key={i} className="flex gap-3 items-start text-sm text-green-700">
                <span className="w-5 h-5 rounded-full bg-green-600 text-white text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">{step.label}</p>
                  {step.sub && <p className="text-xs text-green-600 mt-0.5">{step.sub}</p>}
                </div>
              </li>
            ))}
          </ol>

          <PrintLabelsButton
            orderId={order.id}
            studentName={studentName}
            pickupPointName={pickupPoint?.name ?? ''}
            items={orderItems.map(item => ({
              boxSize: item.box_size as BoxSize,
              quantity: item.quantity,
            }))}
          />
        </div>
      ) : (
        <>
          {isNew && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 md:p-5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center shrink-0">
                <PartyPopper className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-semibold text-green-800">Prenotazione confermata!</p>
                <p className="mt-1 text-sm text-green-700">
                  Riceverai un messaggio dal manager con i dettagli del ritiro.
                </p>
              </div>
            </div>
          )}
          {/* Print labels — shown when not new or order is cancelled */}
          {order.status !== 'cancelled' && (
            <div className="flex justify-end">
              <PrintLabelsButton
                orderId={order.id}
                studentName={studentName}
                pickupPointName={pickupPoint?.name ?? ''}
                items={orderItems.map(item => ({
                  boxSize: item.box_size as BoxSize,
                  quantity: item.quantity,
                }))}
              />
            </div>
          )}
        </>
      )}

      {/* 2-column grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* LEFT: main content */}
        <div className="flex flex-col gap-6 min-w-0">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Stato del pacco</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusTimeline
                currentStatus={order.status as OrderStatus}
                history={history}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Dettagli prenotazione</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <Row label="Punto raccolta" value={`${pickupPoint?.name ?? ''}\n${pickupPoint?.address ?? ''}`} />
              <Row label="Data ritiro" value={pickupDate?.date ? formatItalianDate(pickupDate.date) : '—'} />
              <div className="flex gap-4">
                <span className="w-32 shrink-0 text-gray-400">Data consegna</span>
                <DeliveryDateSelector
                  orderId={order.id}
                  currentDeliveryDateId={order.delivery_date_id}
                  currentDeliveryDate={deliveryDate?.date ?? null}
                  availableDates={availableDeliveryDates}
                  canChange={canChangeDelivery}
                />
              </div>
              {order.student_notes && <Row label="Note" value={order.student_notes} />}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Scatole</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col text-sm">
              <div className="flex flex-col divide-y divide-gray-100">
                {orderItems.map((item, i) => {
                  const box = BOX_SIZES[item.box_size as BoxSize]
                  return (
                    <div key={i} className="flex items-center justify-between py-3 first:pt-0">
                      <div>
                        <p className="font-medium text-gray-900">
                          {item.quantity}× {box.label}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{box.dimensions}</p>
                      </div>
                      <p className="font-medium text-gray-900">
                        {formatPrice(item.unit_price * item.quantity)}
                      </p>
                    </div>
                  )
                })}
              </div>

              <div className="border-t border-gray-200 pt-3 mt-1 flex flex-col gap-2">
                {order.discount_amount > 0 && (
                  <>
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotale</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Sconto</span>
                      <span>-{formatPrice(order.discount_amount)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between border-t border-gray-100 pt-2 font-bold text-base text-gray-900">
                  <span>Totale</span>
                  <span>{formatPrice(order.total_price)}</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 pt-1">
                  <Wallet className="w-3.5 h-3.5" />
                  Paghi alla riconsegna
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: sticky messages */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Messaggi con il manager</CardTitle>
            </CardHeader>
            <CardContent>
              <MessageThread
                messages={messages}
                currentUserId={user.id}
                orderId={order.id}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {order.status === 'booked' && (
        <div className="flex lg:justify-end">
          <ConfirmDialog
            trigger={
              <Button variant="outline" className="w-full lg:w-auto border-red-200 text-red-600 hover:bg-red-50">
                Annulla prenotazione
              </Button>
            }
            title="Annulla prenotazione"
            description="Sei sicuro di voler annullare questa prenotazione? L'operazione non può essere annullata."
            confirmLabel="Sì, annulla"
            destructive
            onConfirm={async () => {
              'use server'
              await cancelOrder(order.id)
            }}
          />
        </div>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <span className="w-32 shrink-0 text-gray-400">{label}</span>
      <span className="font-medium whitespace-pre-line text-gray-800">{value}</span>
    </div>
  )
}
