'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { unmarkOrderPaid } from '@/lib/actions/orders'
import { toast } from 'sonner'

interface Props {
  orderId: string
}

export function UnmarkPaidButton({ orderId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleUnmark() {
    setLoading(true)
    const result = await unmarkOrderPaid(orderId)
    setLoading(false)
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success('Pagamento rimosso')
    router.refresh()
  }

  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline" className="text-gray-500 border-gray-200 hover:bg-gray-50" disabled={loading}>
          {loading ? 'Elaborazione...' : 'Correggi'}
        </Button>
      }
      title="Correggi pagamento"
      description="Sei sicuro di voler rimuovere la registrazione del pagamento? Il pagamento potrà essere re-registrato."
      confirmLabel="Sì, rimuovi"
      onConfirm={handleUnmark}
    />
  )
}
