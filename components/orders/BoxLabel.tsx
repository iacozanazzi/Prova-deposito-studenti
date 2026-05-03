import { QRCodeSVG } from 'qrcode.react'
import { BOX_SIZES } from '@/lib/utils/constants'
import type { BoxSize } from '@/lib/supabase/types'

export interface LabelData {
  orderId: string
  studentName: string
  boxSize: BoxSize
  boxNumber: number
  totalBoxes: number
  pickupPointName: string
}

export function BoxLabel({ label }: { label: LabelData }) {
  const box = BOX_SIZES[label.boxSize]
  const qrUrl = `${process.env.NEXT_PUBLIC_APP_URL}/gestione/ordini/${label.orderId}`
  const shortId = label.orderId.slice(0, 8).toUpperCase()

  return (
    <div className="w-[10cm] h-[7cm] border border-gray-300 rounded-lg p-4 flex gap-4 items-center bg-white">
      {/* QR code */}
      <div className="shrink-0 flex flex-col items-center gap-1">
        <QRCodeSVG value={qrUrl} size={140} level="M" />
        <span className="text-[10px] text-gray-400 font-mono">#{shortId}</span>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="text-lg font-bold text-gray-900 truncate">
          {label.studentName}
        </div>

        <div className="text-sm font-semibold text-gray-700">
          {box.label} — {box.dimensions}
        </div>

        <div className="text-2xl font-black text-primary">
          Scatola {label.boxNumber}/{label.totalBoxes}
        </div>

        <div className="text-xs text-gray-500 truncate mt-1">
          📍 {label.pickupPointName}
        </div>
      </div>
    </div>
  )
}
