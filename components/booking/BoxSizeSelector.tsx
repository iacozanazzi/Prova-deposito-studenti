'use client'

import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BOX_SIZES } from '@/lib/utils/constants'
import { formatPrice } from '@/lib/utils/pricing'
import type { BoxSize } from '@/lib/supabase/types'
import type { BoxSelection } from '@/lib/utils/pricing'
import { Badge } from '@/components/ui/badge'

interface BoxSizeSelectorProps {
  value: BoxSelection
  onChange: (val: BoxSelection) => void
}

export function BoxSizeSelector({ value, onChange }: BoxSizeSelectorProps) {
  function adjust(size: BoxSize, delta: number) {
    onChange({ ...value, [size]: Math.max(0, value[size] + delta) })
  }

  return (
    <div className="flex flex-col gap-4">
      {(Object.entries(BOX_SIZES) as [BoxSize, (typeof BOX_SIZES)[BoxSize]][]).map(
        ([size, config]) => (
          <div
            key={size}
            className={`rounded-xl border-2 p-4 flex items-center gap-4 transition-colors ${
              value[size] > 0 ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
            }`}
          >
            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-semibold text-gray-900">{config.label}</span>
                {config.popular && (
                  <Badge className="bg-blue-600 text-white text-xs py-0">Più scelta</Badge>
                )}
              </div>
              <p className="text-xs text-gray-500 font-mono">{config.dimensions}</p>
              <p className="text-xs text-gray-400 mt-0.5">{config.description}</p>
            </div>

            {/* Price */}
            <div className="text-right shrink-0">
              <p className="font-bold text-gray-900">{formatPrice(config.price)}</p>
              <p className="text-xs text-gray-400">a scatola</p>
            </div>

            {/* Counter */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => adjust(size, -1)}
                disabled={value[size] === 0}
              >
                <Minus className="w-3 h-3" />
              </Button>
              <span className="w-6 text-center font-semibold text-gray-900">{value[size]}</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => adjust(size, 1)}
              >
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  )
}
