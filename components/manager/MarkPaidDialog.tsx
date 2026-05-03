'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { markOrderPaid } from '@/lib/actions/orders'
import { PAYMENT_METHOD_CONFIG } from '@/lib/utils/constants'
import { formatPrice } from '@/lib/utils/pricing'
import type { PaymentMethod } from '@/lib/supabase/types'

interface Props {
  orderId: string
  totalPrice: number
}

const PAYMENT_METHODS = Object.entries(PAYMENT_METHOD_CONFIG) as [PaymentMethod, { label: string }][]

export function MarkPaidDialog({ orderId, totalPrice }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [paymentNotes, setPaymentNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    setLoading(true)
    setError(null)
    const result = await markOrderPaid(orderId, { paymentMethod, paymentNotes: paymentNotes.trim() || undefined })
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  function handleOpenChange(next: boolean) {
    if (loading) return
    if (!next) {
      setError(null)
      setPaymentMethod('cash')
      setPaymentNotes('')
    }
    setOpen(next)
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Segna come pagato
      </Button>
      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Registra pagamento</AlertDialogTitle>
          </AlertDialogHeader>

          <div className="flex flex-col gap-4 py-1">
            <p className="text-sm text-gray-700">
              Importo: <span className="font-semibold">{formatPrice(totalPrice)}</span>
            </p>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="payment-method" className="text-sm font-medium text-gray-700">
                Modalità di pagamento
              </label>
              <select
                id="payment-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {PAYMENT_METHODS.map(([value, config]) => (
                  <option key={value} value={value}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="payment-notes" className="text-sm font-medium text-gray-700">
                Note aggiuntive <span className="text-gray-400 font-normal">(opzionale)</span>
              </label>
              <Textarea
                id="payment-notes"
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="Note aggiuntive..."
                className="min-h-20"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Annulla</AlertDialogCancel>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? 'Salvataggio...' : 'Conferma pagamento'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
