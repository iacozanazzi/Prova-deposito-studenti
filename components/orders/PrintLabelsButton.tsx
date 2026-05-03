'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BoxLabel, type LabelData } from './BoxLabel'
import type { BoxSize } from '@/lib/supabase/types'

interface PrintLabelsButtonProps {
  orderId: string
  studentName: string
  pickupPointName: string
  items: { boxSize: BoxSize; quantity: number }[]
}

function buildLabels(props: PrintLabelsButtonProps): LabelData[] {
  const labels: LabelData[] = []
  const totalBoxes = props.items.reduce((sum, item) => sum + item.quantity, 0)
  let boxNumber = 1

  for (const item of props.items) {
    for (let i = 0; i < item.quantity; i++) {
      labels.push({
        orderId: props.orderId,
        studentName: props.studentName,
        boxSize: item.boxSize,
        boxNumber: boxNumber++,
        totalBoxes,
        pickupPointName: props.pickupPointName,
      })
    }
  }

  return labels
}

export function PrintLabelsButton(props: PrintLabelsButtonProps) {
  const labels = buildLabels(props)

  return (
    <>
      <Button
        variant="outline"
        className="gap-2"
        onClick={() => window.print()}
      >
        <Printer className="w-4 h-4" />
        Stampa etichette ({labels.length})
      </Button>

      {/* Hidden print container — visible only via @media print CSS */}
      <div className="print-labels">
        <div className="flex flex-col items-center gap-6 p-8">
          {labels.map((label, i) => (
            <div key={i} className={i < labels.length - 1 ? 'label-page-break' : ''}>
              <BoxLabel label={label} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
