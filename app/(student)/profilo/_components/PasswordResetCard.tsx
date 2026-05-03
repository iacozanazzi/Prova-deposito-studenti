'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sendPasswordResetEmail } from '@/lib/actions/profile'
import { toast } from 'sonner'

export function PasswordResetCard() {
  const [sendingReset, setSendingReset] = useState(false)

  async function handlePasswordReset() {
    setSendingReset(true)
    try {
      await sendPasswordResetEmail()
      toast.success('Link di reset inviato alla tua email.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Errore durante l\'invio.')
    } finally {
      setSendingReset(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Sicurezza</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500 mb-4">
          Ricevi un link via email per reimpostare la tua password.
        </p>
        <Button
          variant="outline"
          onClick={handlePasswordReset}
          disabled={sendingReset}
          className="w-full"
        >
          {sendingReset ? 'Invio in corso...' : 'Cambia password'}
        </Button>
      </CardContent>
    </Card>
  )
}
