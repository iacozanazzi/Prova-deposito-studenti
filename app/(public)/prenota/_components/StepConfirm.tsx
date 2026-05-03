'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { createOrder } from '@/lib/actions/booking'
import { formatItalianDate, formatTimeSlot } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { BOX_SIZES } from '@/lib/utils/constants'
import { MapPin, Calendar, Package, Tag, Info, Printer, Ban, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import type { BoxSize } from '@/lib/supabase/types'

export function StepConfirm() {
  const store = useBookingStore()
  const [loading, setLoading] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      setIsLoggedIn(!!data.user)
      setAuthChecked(true)
    })
  }, [])

  const boxEntries = (Object.entries(store.boxes) as [BoxSize, number][]).filter(([, q]) => q > 0)

  async function handleSubmit() {
    setLoading(true)
    try {
      await createOrder({
        cityId: store.cityId!,
        pickupPointId: store.pickupPointId!,
        pickupDateId: store.pickupDateId!,
        deliveryDateId: null,
        discountCodeId: store.discount?.id ?? null,
        discountAmount: store.discountAmount,
        totalPrice: store.totalPrice,
        managerEarnings: store.managerEarnings,
        studentNotes: store.studentNotes,
        boxes: store.boxes,
      })
      store.reset()
    } catch (err) {
      const error = err as Error & { digest?: string }
      if (error.digest?.startsWith('NEXT_REDIRECT')) throw err
      toast.error(error.message)
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Summary card — mobile only (desktop uses sidebar) */}
      <div className="lg:hidden bg-gray-50 rounded-xl divide-y divide-gray-200 border border-gray-200">
        <Row icon={<MapPin className="w-4 h-4 text-gray-400" />} label="Città" value={store.cityName ?? ''} />
        <Row icon={<MapPin className="w-4 h-4 text-gray-400" />} label="Punto di raccolta" value={`${store.pickupPointName}\n${store.pickupPointAddress}`} />
        <Row
          icon={<Calendar className="w-4 h-4 text-gray-400" />}
          label="Data ritiro"
          value={`${formatItalianDate(store.pickupDate!)} · ${store.pickupTimeSlot}`}
        />
        <div className="flex gap-3 p-4">
          <Package className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-500 mb-1">Scatole</p>
            {boxEntries.map(([size, qty]) => (
              <p key={size} className="text-sm font-medium text-gray-800">
                {qty}× {BOX_SIZES[size].label} ({BOX_SIZES[size].dimensions}) — {formatPrice(BOX_SIZES[size].price * qty)}
              </p>
            ))}
          </div>
        </div>
        {store.discount && (
          <Row
            icon={<Tag className="w-4 h-4 text-green-500" />}
            label="Sconto applicato"
            value={`${store.discount.code} — -${formatPrice(store.discountAmount)}`}
          />
        )}
        <div className="flex justify-between items-center p-4">
          <span className="font-bold text-gray-900">Totale da pagare</span>
          <span className="font-bold text-xl text-gray-900">{formatPrice(store.totalPrice)}</span>
        </div>
        <p className="text-center text-xs text-gray-400 pb-3">Paghi solo alla riconsegna a settembre</p>
      </div>

      {/* Student notes */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="notes">Informazioni extra <span className="text-gray-400 font-normal">(opzionale)</span></Label>
        <Textarea
          id="notes"
          placeholder="Es: Le scatole sono in portineria nel blocco A, chiedi di Marco. Dicci tutto ciò che potrebbe esserci utile!"
          value={store.studentNotes}
          onChange={e => store.setStudentNotes(e.target.value)}
          rows={3}
        />
      </div>

      {/* Regole pacchi */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-600 shrink-0" />
          <p className="font-semibold text-blue-800 text-sm">Prima di confermare</p>
        </div>
        <ul className="flex flex-col gap-2 text-sm text-blue-700">
          <li className="flex gap-2 items-start">
            <Printer className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
            <span>Dopo la conferma dovrai <strong>stampare e incollare un&apos;etichetta QR</strong> su ogni scatola — il manager la scannerizza al ritiro</span>
          </li>
          <li className="flex gap-2 items-start">
            <Package className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
            <span>Le scatole devono essere <strong>sigillate con nastro adesivo</strong> prima della consegna</span>
          </li>
          <li className="flex gap-2 items-start">
            <Ban className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
            <span>Non inserire <strong>liquidi, alimenti deperibili, oggetti di valore</strong> o materiali pericolosi</span>
          </li>
          <li className="flex gap-2 items-start">
            <Wallet className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
            <span>Il pagamento avviene <strong>alla riconsegna</strong> a settembre</span>
          </li>
        </ul>
      </div>

      {authChecked && !isLoggedIn ? (
        <div className="flex flex-col gap-3 pt-2">
          <p className="text-sm text-gray-600 text-center">
            Per completare la prenotazione crea un account o accedi.
          </p>
          <Link href="/registrati?next=/prenota">
            <Button size="lg" className="w-full">Crea account e prenota</Button>
          </Link>
          <Link href="/login?next=/prenota" className="text-center text-sm text-gray-500 hover:underline">
            Hai già un account? Accedi
          </Link>
        </div>
      ) : authChecked ? (
        <Button size="lg" className="w-full" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Prenotazione in corso...' : 'Conferma prenotazione'}
        </Button>
      ) : null}
    </div>
  )
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3 p-4">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800 whitespace-pre-line">{value}</p>
      </div>
    </div>
  )
}
