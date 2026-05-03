'use client'

import { useEffect } from 'react'
import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { BoxSizeSelector } from '@/components/booking/BoxSizeSelector'
import { DiscountCodeInput } from '@/components/booking/DiscountCodeInput'
import { Button } from '@/components/ui/button'
import { calculatePricing, totalBoxCount, formatPrice } from '@/lib/utils/pricing'
import type { BookingDiscount } from '@/lib/hooks/useBookingStore'

export function StepBoxes({ onNext }: { onNext: () => void }) {
  const { boxes, discount, setBoxes, setDiscount, setPricing } = useBookingStore()

  // Recalculate pricing whenever boxes or discount changes
  useEffect(() => {
    const pricing = calculatePricing(
      boxes,
      discount ? { type: discount.type, value: discount.value } : null
    )
    setPricing(pricing.subtotal, pricing.discountAmount, pricing.totalPrice, pricing.managerEarnings)
  }, [boxes, discount, setPricing])

  const pricing = calculatePricing(
    boxes,
    discount ? { type: discount.type, value: discount.value } : null
  )
  const total = totalBoxCount(boxes)

  function handleApplyDiscount(d: BookingDiscount | null) {
    setDiscount(d)
  }

  return (
    <div className="flex flex-col gap-6">
      <BoxSizeSelector value={boxes} onChange={setBoxes} />

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-gray-700">Codice sconto</p>
        <DiscountCodeInput onApply={handleApplyDiscount} applied={discount} />
      </div>

      {/* Price summary */}
      {total > 0 && (
        <div className="bg-gray-50 rounded-xl p-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotale ({total} scatol{total === 1 ? 'a' : 'e'})</span>
            <span>{formatPrice(pricing.subtotal)}</span>
          </div>
          {pricing.discountAmount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Sconto</span>
              <span>-{formatPrice(pricing.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2 mt-1">
            <span>Totale</span>
            <span>{formatPrice(pricing.totalPrice)}</span>
          </div>
          <p className="text-xs text-gray-400 text-center mt-1">Paghi solo alla riconsegna a settembre</p>
        </div>
      )}

      <Button
        onClick={onNext}
        disabled={total === 0}
        className="w-full"
      >
        Continua
      </Button>
    </div>
  )
}
