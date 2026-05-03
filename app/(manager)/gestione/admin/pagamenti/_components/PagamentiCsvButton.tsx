'use client'

import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'

interface PagamentoRow {
  id: string
  total_price: number
  paidAtFormatted: string
  payment_method: string
  payment_notes: string | null
  studentName: string
  paidByName: string
  methodLabel: string
}

export function PagamentiCsvButton({ orders }: { orders: PagamentoRow[] }) {
  function handleExport() {
    const header = ['Data pagamento', 'Studente', 'Ordine #', 'Importo (€)', 'Modalità', 'Note', 'Registrato da']
    const rows = orders.map((o) => [
      o.paidAtFormatted,
      o.studentName,
      o.id.slice(0, 8).toUpperCase(),
      o.total_price.toFixed(2),
      o.methodLabel,
      o.payment_notes ?? '',
      o.paidByName,
    ])

    const csvContent = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pagamenti-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
      <Download className="w-4 h-4" />
      Esporta CSV
    </Button>
  )
}
