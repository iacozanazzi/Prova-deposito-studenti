'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { createCity, toggleCityActive } from '@/lib/actions/admin'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'

interface City {
  id: string
  name: string
  slug: string
  is_active: boolean
}

export default function CittaPage() {
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadCities() {
    const supabase = createClient()
    const { data } = await supabase
      .from('cities')
      .select('id, name, slug, is_active')
      .order('name')
    setCities(data ?? [])
    setLoading(false)
  }

  useEffect(() => { loadCities() }, [])

  // Auto-generate slug from name
  function handleNameChange(value: string) {
    setName(value)
    setSlug(
      value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
    )
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) return
    setSubmitting(true)
    try {
      await createCity(name, slug)
      toast.success('Città creata')
      setName('')
      setSlug('')
      setShowForm(false)
      loadCities()
    } catch (err) {
      toast.error((err as Error).message)
    }
    setSubmitting(false)
  }

  async function handleToggle(city: City) {
    try {
      await toggleCityActive(city.id, !city.is_active)
      toast.success(city.is_active ? 'Città disattivata' : 'Città attivata')
      loadCities()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestione Città</h1>
          <p className="text-gray-500 text-sm mt-1">Città dove il servizio è attivo</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant={showForm ? 'outline' : 'default'}>
          <Plus className="w-4 h-4 mr-1" />
          {showForm ? 'Annulla' : 'Nuova città'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="name">Nome</Label>
                  <Input id="name" value={name} onChange={e => handleNameChange(e.target.value)} placeholder="es. Bologna" required />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" value={slug} onChange={e => setSlug(e.target.value)} placeholder="es. bologna" required />
                </div>
              </div>
              <Button type="submit" disabled={submitting} className="self-end">
                {submitting ? 'Creazione...' : 'Crea città'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Città ({cities.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Caricamento...</p>
          ) : cities.length === 0 ? (
            <p className="text-sm text-gray-400">Nessuna città configurata</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 font-medium">Nome</th>
                    <th className="pb-2 font-medium">Slug</th>
                    <th className="pb-2 font-medium">Stato</th>
                    <th className="pb-2 font-medium text-right">Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {cities.map(city => (
                    <tr key={city.id} className="border-b last:border-0">
                      <td className="py-3 font-medium text-gray-900">{city.name}</td>
                      <td className="py-3 text-gray-500">{city.slug}</td>
                      <td className="py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${city.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {city.is_active ? 'Attiva' : 'Inattiva'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleToggle(city)}>
                          {city.is_active ? 'Disattiva' : 'Attiva'}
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
