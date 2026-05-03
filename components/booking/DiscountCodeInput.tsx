'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle } from 'lucide-react'
import { toast } from 'sonner'

interface DiscountResult {
  id: string
  type: 'percent' | 'fixed'
  value: number
  code: string
}

interface DiscountCodeInputProps {
  onApply: (discount: DiscountResult | null) => void
  applied: DiscountResult | null
}

export function DiscountCodeInput({ onApply, applied }: DiscountCodeInputProps) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleValidate() {
    if (!code.trim()) return
    setLoading(true)

    try {
      const res = await fetch('/api/discount/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      })
      const data = await res.json()
      if (!res.ok || !data.valid) {
        toast.error(data.error || 'Codice non valido o scaduto.')
        onApply(null)
      } else {
        toast.success('Codice sconto applicato!')
        onApply({ id: data.id, type: data.type, value: data.value, code: code.trim().toUpperCase() })
      }
    } catch {
      toast.error('Errore nella verifica del codice.')
    } finally {
      setLoading(false)
    }
  }

  function handleRemove() {
    setCode('')
    onApply(null)
  }

  if (applied) {
    return (
      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
        <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
        <span className="text-sm text-green-800 font-medium flex-1">
          Codice <strong>{applied.code}</strong> applicato —{' '}
          {applied.type === 'percent' ? `${applied.value}% di sconto` : `€${applied.value} di sconto`}
        </span>
        <button onClick={handleRemove} className="text-green-600 hover:text-green-800">
          <XCircle className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex gap-2">
      <Input
        placeholder="Codice sconto (opzionale)"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        onKeyDown={e => e.key === 'Enter' && handleValidate()}
        className="flex-1"
      />
      <Button
        type="button"
        variant="outline"
        onClick={handleValidate}
        disabled={loading || !code.trim()}
      >
        {loading ? 'Verifica...' : 'Applica'}
      </Button>
    </div>
  )
}
