'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { createDiscountCode, toggleDiscountActive } from '@/lib/actions/admin'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'

interface DiscountCode {
  id: string
  code: string
  discount_type: 'percent' | 'fixed'
  discount_value: number
  max_uses: number | null
  used_count: number
  valid_from: string | null
  valid_until: string | null
  is_active: boolean
}

export default function ScontiPage() {
  const [codes, setCodes] = useState<DiscountCode[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  // Form state
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent')
  const [discountValue, setDiscountValue] = useState('')
  const [maxUses, setMaxUses] = useState('')
  const [validFrom, setValidFrom] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadCodes() {
    const supabase = createClient()
    const { data } = await supabase
      .from('discount_codes')
      .select('id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, is_active')
      .order('created_at', { ascending: false })
    setCodes((data ?? []) as DiscountCode[])
    setLoading(false)
  }

  useEffect(() => { loadCodes() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim() || !discountValue) return
    setSubmitting(true)
    try {
      await createDiscountCode({
        code,
        discountType,
        discountValue: Number(discountValue),
        maxUses: maxUses ? Number(maxUses) : null,
        validFrom: validFrom || null,
        validUntil: validUntil || null,
      })
      toast.success('Codice sconto creato')
      setCode('')
      setDiscountValue('')
      setMaxUses('')
      setValidFrom('')
      setValidUntil('')
      setShowForm(false)
      loadCodes()
    } catch (err) {
      toast.error((err as Error).message)
    }
    setSubmitting(false)
  }

  async function handleToggle(item: DiscountCode) {
    try {
      await toggleDiscountActive(item.id, !item.is_active)
      toast.success(item.is_active ? 'Codice disattivato' : 'Codice attivato')
      loadCodes()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  function formatDiscount(item: DiscountCode) {
    return item.discount_type === 'percent'
      ? `${item.discount_value}%`
      : `€${Number(item.discount_value).toFixed(2).replace('.', ',')}`
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestione Sconti</h1>
          <p className="text-gray-500 text-sm mt-1">Codici sconto e promozioni</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant={showForm ? 'outline' : 'default'}>
          <Plus className="w-4 h-4 mr-1" />
          {showForm ? 'Annulla' : 'Nuovo codice'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="code">Codice</Label>
                  <Input
                    id="code"
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    placeholder="es. ESTATE2026"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="type">Tipo sconto</Label>
                  <select
                    id="type"
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value as 'percent' | 'fixed')}
                    className="text-sm border border-gray-200 rounded-md px-3 py-2 bg-white"
                  >
                    <option value="percent">Percentuale (%)</option>
                    <option value="fixed">Fisso (€)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="value">Valore</Label>
                  <Input
                    id="value"
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountValue}
                    onChange={e => setDiscountValue(e.target.value)}
                    placeholder={discountType === 'percent' ? 'es. 10' : 'es. 5.00'}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="maxUses">Max utilizzi</Label>
                  <Input
                    id="maxUses"
                    type="number"
                    min="1"
                    value={maxUses}
                    onChange={e => setMaxUses(e.target.value)}
                    placeholder="Illimitati"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="validFrom">Valido dal</Label>
                  <Input
                    id="validFrom"
                    type="date"
                    value={validFrom}
                    onChange={e => setValidFrom(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="validUntil">Valido fino al</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={validUntil}
                    onChange={e => setValidUntil(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" disabled={submitting} className="self-end">
                {submitting ? 'Creazione...' : 'Crea codice'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Codici sconto ({codes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Caricamento...</p>
          ) : codes.length === 0 ? (
            <p className="text-sm text-gray-400">Nessun codice sconto</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 font-medium">Codice</th>
                    <th className="pb-2 font-medium">Sconto</th>
                    <th className="pb-2 font-medium text-center">Utilizzi</th>
                    <th className="pb-2 font-medium">Validità</th>
                    <th className="pb-2 font-medium">Stato</th>
                    <th className="pb-2 font-medium text-right">Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {codes.map(item => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-3 font-mono font-medium text-gray-900">{item.code}</td>
                      <td className="py-3 text-gray-700">{formatDiscount(item)}</td>
                      <td className="py-3 text-center text-gray-600">
                        {item.used_count}{item.max_uses ? `/${item.max_uses}` : ''}
                      </td>
                      <td className="py-3 text-gray-500 text-xs">
                        {item.valid_from || item.valid_until
                          ? `${item.valid_from ?? '...'} → ${item.valid_until ?? '...'}`
                          : 'Sempre'}
                      </td>
                      <td className="py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${item.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {item.is_active ? 'Attivo' : 'Inattivo'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleToggle(item)}>
                          {item.is_active ? 'Disattiva' : 'Attiva'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
