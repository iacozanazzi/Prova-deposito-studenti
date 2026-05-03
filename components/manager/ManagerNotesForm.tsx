'use client'

import { useState } from 'react'
import { updateManagerNotes } from '@/lib/actions/orders'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Save } from 'lucide-react'

export function ManagerNotesForm({ orderId, initialNotes }: { orderId: string; initialNotes: string | null }) {
  const [notes, setNotes] = useState(initialNotes ?? '')
  const [saving, setSaving] = useState(false)
  const dirty = notes !== (initialNotes ?? '')

  async function handleSave() {
    setSaving(true)
    try {
      await updateManagerNotes(orderId, notes)
      toast.success('Note salvate')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Note interne (visibili solo a te)"
        rows={3}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <div className="flex justify-end">
        <Button
          size="sm"
          variant="outline"
          disabled={!dirty || saving}
          onClick={handleSave}
          className="gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Salvataggio...' : 'Salva note'}
        </Button>
      </div>
    </div>
  )
}
