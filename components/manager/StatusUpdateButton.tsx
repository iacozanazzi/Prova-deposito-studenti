'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { updateOrderStatus, reverseOrderStatus } from '@/lib/actions/orders'
import { MANAGER_STATUS_TRANSITIONS, MANAGER_TRANSITION_LABELS, MANAGER_REVERSE_TRANSITIONS, MANAGER_REVERSE_LABELS } from '@/lib/utils/constants'
import { toast } from 'sonner'
import type { OrderStatus } from '@/lib/supabase/types'

export function StatusUpdateButton({
  orderId,
  currentStatus,
}: {
  orderId: string
  currentStatus: OrderStatus
}) {
  const [loading, setLoading] = useState(false)

  const nextStatus = MANAGER_STATUS_TRANSITIONS[currentStatus]
  const label = MANAGER_TRANSITION_LABELS[currentStatus]
  const prevStatus = MANAGER_REVERSE_TRANSITIONS[currentStatus]
  const reverseLabel = MANAGER_REVERSE_LABELS[currentStatus]
  const cancellable = currentStatus !== 'delivered' && currentStatus !== 'cancelled'

  async function handleUpdate(status: OrderStatus) {
    setLoading(true)
    try {
      await updateOrderStatus(orderId, status)
      toast.success('Stato aggiornato')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function handleReverse() {
    setLoading(true)
    try {
      await reverseOrderStatus(orderId)
      toast.success('Stato ripristinato')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (!nextStatus && !cancellable) return null

  return (
    <div className="flex flex-col gap-2">
      {nextStatus && label && (
        <ConfirmDialog
          trigger={
            <Button className="flex-1" disabled={loading}>
              {loading ? 'Aggiornamento...' : label}
            </Button>
          }
          title={label}
          description="Confermi di voler aggiornare lo stato dell'ordine?"
          confirmLabel="Sì, conferma"
          onConfirm={() => handleUpdate(nextStatus)}
        />
      )}
      <div className="flex gap-2">
        {prevStatus && reverseLabel && (
          <ConfirmDialog
            trigger={
              <Button variant="outline" className="flex-1 text-gray-500 border-gray-200 hover:bg-gray-50" disabled={loading}>
                ↩ {reverseLabel}
              </Button>
            }
            title="Correggi stato"
            description={`L'ordine tornerà allo stato precedente. Lo studente non verrà notificato.`}
            confirmLabel="Sì, correggi"
            onConfirm={handleReverse}
          />
        )}
        {cancellable && (
          <ConfirmDialog
            trigger={
              <Button variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50" disabled={loading}>
                Annulla ordine
              </Button>
            }
            title="Annulla ordine"
            description="Sei sicuro di voler annullare questo ordine? L'operazione non può essere annullata."
            confirmLabel="Sì, annulla"
            destructive
            onConfirm={() => handleUpdate('cancelled')}
          />
        )}
      </div>
    </div>
  )
}
