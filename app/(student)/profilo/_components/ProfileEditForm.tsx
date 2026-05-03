'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { updateProfile } from '@/lib/actions/profile'
import { toast } from 'sonner'

interface Props {
  initialName: string
  initialPhone: string
}

export function ProfileEditForm({ initialName, initialPhone }: Props) {
  const [fullName, setFullName] = useState(initialName)
  const [phone, setPhone] = useState(initialPhone)
  const [saving, setSaving] = useState(false)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await updateProfile(fullName, phone)
      toast.success('Profilo aggiornato.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Errore durante il salvataggio.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Modifica dati</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="fullName">Nome e cognome</Label>
            <Input
              id="fullName"
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
              placeholder="Mario Rossi"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="phone">
              Telefono <span className="text-gray-400 font-normal">(opzionale)</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+39 333 1234567"
            />
          </div>
          <Button type="submit" disabled={saving} className="w-full sm:w-auto sm:self-start">
            {saving ? 'Salvataggio...' : 'Salva modifiche'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
