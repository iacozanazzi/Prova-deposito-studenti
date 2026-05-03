'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createPickupDate, deletePickupDate } from '@/lib/actions/pickup-dates'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatItalianDate, formatTimeSlot } from '@/lib/utils/dates'
import { toast } from 'sonner'
import { Trash2, Plus, Users } from 'lucide-react'
import type { PickupPoint, PickupDate } from '@/lib/supabase/types'

type PickupDateWithPoint = PickupDate & { pickup_points: { name: string } }

function capacityColor(booked: number, max: number): string {
  if (max === 0) return 'bg-gray-300'
  const pct = booked / max
  if (pct >= 0.9) return 'bg-red-500'
  if (pct >= 0.7) return 'bg-amber-400'
  return 'bg-green-500'
}

export function RititiClient({
  initialPoints,
  initialDates,
}: {
  initialPoints: PickupPoint[]
  initialDates: PickupDateWithPoint[]
}) {
  const router = useRouter()
  const [form, setForm] = useState({
    pickupPointId: initialPoints[0]?.id ?? '',
    date: '',
    timeSlotStart: '09:00',
    timeSlotEnd: '13:00',
    maxCapacity: 20,
  })
  const [saving, setSaving] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await createPickupDate(form)
      toast.success('Data aggiunta')
      setForm(f => ({ ...f, date: '' }))
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deletePickupDate(id)
      toast.success('Data eliminata')
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Date di ritiro</h1>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4" /> Aggiungi data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Punto di raccolta</Label>
              <Select value={form.pickupPointId} onValueChange={v => setForm(f => ({ ...f, pickupPointId: v ?? '' }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona punto" />
                </SelectTrigger>
                <SelectContent>
                  {initialPoints.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Data</Label>
                <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Dalle</Label>
                <Input type="time" value={form.timeSlotStart} onChange={e => setForm(f => ({ ...f, timeSlotStart: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Alle</Label>
                <Input type="time" value={form.timeSlotEnd} onChange={e => setForm(f => ({ ...f, timeSlotEnd: e.target.value }))} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Capacità massima</Label>
              <Input type="number" min={1} max={100} value={form.maxCapacity} onChange={e => setForm(f => ({ ...f, maxCapacity: parseInt(e.target.value) || 20 }))} />
            </div>
            <Button type="submit" disabled={saving || !form.pickupPointId || !form.date}>
              {saving ? 'Salvataggio...' : 'Aggiungi data'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {initialDates.length === 0 ? (
          <p className="text-sm text-gray-400">Nessuna data configurata.</p>
        ) : (
          initialDates.map(d => (
            <div key={d.id} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{formatItalianDate(d.date)}</p>
                <p className="text-sm text-gray-400">
                  {d.pickup_points?.name} · {formatTimeSlot(d.time_slot_start, d.time_slot_end)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Users className="w-3 h-3" />
                  <span>{d.booked_count}/{d.max_capacity}</span>
                </div>
                <div className="w-16 bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${capacityColor(d.booked_count, d.max_capacity)}`}
                    style={{
                      width: `${d.max_capacity > 0 ? Math.min((d.booked_count / d.max_capacity) * 100, 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
              {d.booked_count === 0 && (
                <ConfirmDialog
                  trigger={
                    <button className="text-gray-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  }
                  title="Elimina data"
                  description="Sei sicuro di voler eliminare questa data di ritiro?"
                  confirmLabel="Elimina"
                  destructive
                  onConfirm={() => handleDelete(d.id)}
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
