import type { BoxSize, DiscountType } from '@/lib/supabase/types'
import { BOX_SIZES } from './constants'

export interface BoxSelection {
  small: number
  medium: number
  large: number
}

export interface PricingResult {
  subtotal: number
  discountAmount: number
  totalPrice: number
  managerEarnings: number
}

export function calculatePricing(
  boxes: BoxSelection,
  discount?: { type: DiscountType; value: number } | null
): PricingResult {
  let subtotal = 0
  let managerEarnings = 0

  for (const [size, qty] of Object.entries(boxes) as [BoxSize, number][]) {
    if (qty > 0) {
      const config = BOX_SIZES[size]
      subtotal += config.price * qty
      managerEarnings += config.managerEarnings * qty
    }
  }

  let discountAmount = 0
  if (discount) {
    if (discount.type === 'percent') {
      discountAmount = Math.round((subtotal * discount.value) / 100 * 100) / 100
    } else {
      discountAmount = Math.min(discount.value, subtotal)
    }
  }

  const totalPrice = Math.max(subtotal - discountAmount, 0)

  return { subtotal, discountAmount, totalPrice, managerEarnings }
}

export function totalBoxCount(boxes: BoxSelection): number {
  return boxes.small + boxes.medium + boxes.large
}

export function formatPrice(amount: number): string {
  return `€${amount.toFixed(2).replace('.', ',')}`
}
