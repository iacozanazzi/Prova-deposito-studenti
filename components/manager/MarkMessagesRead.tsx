'use client'

import { useEffect } from 'react'
import { markManagerMessagesRead } from '@/lib/actions/messages'

export function MarkMessagesRead({ orderId }: { orderId: string }) {
  useEffect(() => {
    markManagerMessagesRead(orderId).catch(() => {
      // Best-effort: ignore errors (non-critical mark-as-read operation)
    })
  }, [orderId])
  return null
}
