'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createDeliveryDate, deleteDeliveryDate } from '@/lib/actions/pickup-dates'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatItalianDate } from '@/lib/utils/dates'
import { toast } from 'sonner'
import { Trash2, Plus } from 'lucide-react'
import type { DeliveryDate } from '@/lib/supabase/types'

export function ConsegneClient({
  cityId,
  initialDates,
  orderCountByDate,
}: {
  cityId: string
  initialDates: DeliveryDate[]
  orderCountByDate: Record<string, number>
}) {
  const router = useRouter()
  const [form, setForm] = useState({ date: '', notes: '' })
  const [saving, setSaving] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await createDeliveryDate({ cityId, date: form.date, notes: form.notes })
      toast.success('Data aggiunta')
      setForm({ date: '', notes: '' })
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDeliveryDate(id)
      toast.success('Data eliminata')
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Date di consegna</h1>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4" /> Aggiungi data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Data consegna</Label>
              <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Note <span className="text-gray-400 font-normal">(orari, istruzioni)</span></Label>
              <Textarea
                placeholder="Es: Mattina 9-13, Pomeriggio 15-19. Porta in portineria."
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                rows={2}
              />
            </div>
            <Button type="submit" disabled={saving || !form.date}>
              {saving ? 'Salvataggio...' : 'Aggiungi data'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {initialDates.length === 0 ? (
          <p className="text-sm text-gray-400">Nessuna data di consegna configurata.</p>
        ) : (
          initialDates.map(d => {
            const count = orderCountByDate[d.id] ?? 0
            return (
              <div key={d.id} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-200">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{formatItalianDate(d.date)}</p>
                  {d.notes && <p className="text-sm text-gray-400 mt-0.5">{d.notes}</p>}
                  {count > 0 ? (
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                      {count} {count === 1 ? 'studente' : 'studenti'}
                    </span>
                  ) : (
                    <p className="text-xs text-gray-400 mt-1.5">Nessuno studente</p>
                  )}
                </div>
                <ConfirmDialog
                  trigger={
                    <button className="text-gray-300 hover:text-red-500 transition-colors mt-0.5">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  }
                  title="Elimina data"
                  description={
                    count > 0
                      ? `Questa data ha ${count} ${count === 1 ? 'ordine associato' : 'ordini associati'}. Eliminare comunque?`
                      : 'Elimina questa data di consegna?'
                  }
                  confirmLabel="Elimina"
                  destructive
                  onConfirm={() => handleDelete(d.id)}
                />
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
