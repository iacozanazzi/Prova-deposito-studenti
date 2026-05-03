'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { assignManagerCity, setUserRole, promoteToManager } from '@/lib/actions/admin'
import { toast } from 'sonner'

interface Manager {
  id: string
  full_name: string
  phone: string | null
  city_id: string | null
  cities: { name: string } | null
}

interface City {
  id: string
  name: string
}

export default function ManagerPage() {
  const [managers, setManagers] = useState<Manager[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(true)

  async function loadData() {
    const supabase = createClient()
    const [{ data: mgrs }, { data: cts }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, phone, city_id, cities(name)')
        .eq('role', 'manager')
        .order('full_name'),
      supabase
        .from('cities')
        .select('id, name')
        .eq('is_active', true)
        .order('name'),
    ])
    setManagers((mgrs ?? []) as Manager[])
    setCities(cts ?? [])
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function handleCityChange(managerId: string, cityId: string) {
    try {
      await assignManagerCity(managerId, cityId || null)
      toast.success('Città aggiornata')
      loadData()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  async function handleRemoveRole(managerId: string, name: string) {
    if (!confirm(`Rimuovere il ruolo manager a ${name}? Diventerà studente.`)) return
    try {
      await setUserRole(managerId, 'student')
      toast.success('Ruolo rimosso')
      loadData()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gestione Manager</h1>
        <p className="text-gray-500 text-sm mt-1">Manager attivi e assegnazione città</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Manager ({managers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Caricamento...</p>
          ) : managers.length === 0 ? (
            <p className="text-sm text-gray-400">Nessun manager configurato</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 font-medium">Nome</th>
                    <th className="pb-2 font-medium">Telefono</th>
                    <th className="pb-2 font-medium">Città</th>
                    <th className="pb-2 font-medium text-right">Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {managers.map(m => (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="py-3 font-medium text-gray-900">{m.full_name || '—'}</td>
                      <td className="py-3 text-gray-500">{m.phone || '—'}</td>
                      <td className="py-3">
                        <select
                          value={m.city_id ?? ''}
                          onChange={e => handleCityChange(m.id, e.target.value)}
                          className="text-sm border border-gray-200 rounded-md px-2 py-1 bg-white"
                        >
                          <option value="">Nessuna città</option>
                          {cities.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleRemoveRole(m.id, m.full_name)}
                        >
                          Rimuovi ruolo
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

      <PromoteSection cities={cities} onPromoted={loadData} />
    </div>
  )
}

function PromoteSection({ cities, onPromoted }: { cities: City[]; onPromoted: () => void }) {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handlePromote(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)

    try {
      await promoteToManager(email.trim())
      toast.success('Utente promosso a manager')
      setEmail('')
      onPromoted()
    } catch (err) {
      toast.error((err as Error).message)
    }
    setSubmitting(false)
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Promuovi a manager</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handlePromote} className="flex items-end gap-3">
          <div className="flex-1">
            <label className="text-sm text-gray-500 mb-1 block">Email utente</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="nome@email.com"
              className="w-full text-sm border border-gray-200 rounded-md px-3 py-2"
              required
            />
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Promozione...' : 'Promuovi'}
          </Button>
        </form>
        <p className="text-xs text-gray-400 mt-2">
          L&apos;utente deve essersi già registrato sulla piattaforma.
        </p>
      </CardContent>
    </Card>
  )
}
