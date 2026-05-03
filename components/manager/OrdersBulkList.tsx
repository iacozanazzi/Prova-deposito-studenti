'use client'

import { useState, useTransition, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { bulkUpdateOrderStatus } from '@/lib/actions/orders'
import { MANAGER_STATUS_TRANSITIONS, MANAGER_TRANSITION_LABELS } from '@/lib/utils/constants'
import { formatItalianDate } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { ChevronRight, CheckSquare, Square, X, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import type { OrderStatus } from '@/lib/supabase/types'

interface OrderRow {
  id: string
  status: string
  total_price: number
  manager_earnings: number
  created_at: string
  profiles: { full_name: string | null } | null
  pickup_points: { name: string | null } | null
  pickup_dates: { date: string | null } | null
}

export function OrdersBulkList({ orders }: { orders: OrderRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState('')

  const filteredOrders = search.trim()
    ? orders.filter(o =>
        o.profiles?.full_name?.toLowerCase().includes(search.toLowerCase().trim())
      )
    : orders

  useEffect(() => {
    setSelected(new Set())
  }, [search])

  if (!orders.length) {
    return <EmptyState title="Nessun ordine" description="Nessun ordine corrisponde al filtro selezionato." />
  }

  // Determine bulk advance action based on selected orders
  const selectedOrders = filteredOrders.filter(o => selected.has(o.id))

  const allSelected = selected.size === filteredOrders.length && filteredOrders.length > 0
  const someSelected = selectedOrders.length > 0

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(filteredOrders.map(o => o.id)))
  }

  function toggleOne(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  const advancableStatuses = new Set(
    selectedOrders
      .map(o => MANAGER_STATUS_TRANSITIONS[o.status as OrderStatus])
      .filter(Boolean)
  )
  // Show advance button only if all selected share the same next status
  const bulkNextStatus = advancableStatuses.size === 1
    ? [...advancableStatuses][0] as OrderStatus
    : null
  const bulkNextLabel = bulkNextStatus ? MANAGER_TRANSITION_LABELS[
    selectedOrders[0]?.status as OrderStatus
  ] : null

  const cancellable = selectedOrders.some(
    o => o.status !== 'delivered' && o.status !== 'cancelled'
  )

  async function handleBulk(newStatus: OrderStatus) {
    startTransition(async () => {
      try {
        const { updated } = await bulkUpdateOrderStatus([...selected], newStatus)
        toast.success(`${updated} ordine${updated !== 1 ? 'i' : ''} aggiornato${updated !== 1 ? 'i' : ''}`)
        setSelected(new Set())
      } catch (err) {
        toast.error((err as Error).message)
      }
    })
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Cerca per nome studente…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* No search match */}
      {filteredOrders.length === 0 && search.trim() && (
        <p className="text-sm text-gray-400 text-center py-6">
          Nessun ordine corrisponde a &quot;{search}&quot;
        </p>
      )}

      {/* Select all row — only when results exist */}
      {filteredOrders.length > 0 && (
        <div className="flex items-center gap-3 px-1 py-1">
          <button onClick={toggleAll} className="text-gray-400 hover:text-primary transition-colors">
            {allSelected
              ? <CheckSquare className="w-5 h-5 text-primary" />
              : <Square className="w-5 h-5" />
            }
          </button>
          <span className="text-sm text-gray-500">
            {someSelected ? `${selected.size} selezionati` : 'Seleziona tutti'}
          </span>
        </div>
      )}

      {/* Order rows */}
      {filteredOrders.map(order => {
        const isSelected = selected.has(order.id)
        return (
          <div key={order.id} className="flex items-center gap-3">
            <button
              onClick={() => toggleOne(order.id)}
              className="text-gray-300 hover:text-primary transition-colors shrink-0"
            >
              {isSelected
                ? <CheckSquare className="w-5 h-5 text-primary" />
                : <Square className="w-5 h-5" />
              }
            </button>
            <Link href={`/gestione/ordini/${order.id}`} className="flex-1 min-w-0">
              <Card className={`hover:shadow-md transition-shadow cursor-pointer ${isSelected ? 'ring-2 ring-primary/30' : ''}`}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">{order.profiles?.full_name}</p>
                    <p className="text-sm text-gray-400">
                      {order.pickup_points?.name} · {order.pickup_dates?.date ? formatItalianDate(order.pickup_dates.date) : '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <OrderStatusBadge status={order.status as OrderStatus} />
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{formatPrice(order.total_price)}</p>
                      <p className="text-xs text-green-600">+{formatPrice(order.manager_earnings)}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
                </CardContent>
              </Card>
            </Link>
          </div>
        )
      })}

      {/* Floating bulk action bar */}
      {someSelected && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-foreground text-white rounded-2xl shadow-2xl px-4 py-3">
          <span className="text-sm font-medium mr-2">{selected.size} selezionati</span>

          {bulkNextStatus && bulkNextLabel && (
            <ConfirmDialog
              trigger={
                <Button size="sm" disabled={isPending} className="bg-primary hover:bg-primary/90 text-white">
                  {bulkNextLabel}
                </Button>
              }
              title={bulkNextLabel}
              description={`Aggiorna lo stato di ${selected.size} ordini?`}
              confirmLabel="Sì, conferma"
              onConfirm={() => handleBulk(bulkNextStatus)}
            />
          )}

          {cancellable && (
            <ConfirmDialog
              trigger={
                <Button size="sm" variant="outline" disabled={isPending}
                  className="border-red-400 text-red-400 hover:bg-red-500 hover:text-white hover:border-red-500">
                  Annulla ordini
                </Button>
              }
              title="Annulla ordini"
              description={`Annulli ${selected.size} ordini? L'operazione non può essere annullata.`}
              confirmLabel="Sì, annulla"
              destructive
              onConfirm={() => handleBulk('cancelled')}
            />
          )}

          <button
            onClick={() => setSelected(new Set())}
            className="ml-1 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
