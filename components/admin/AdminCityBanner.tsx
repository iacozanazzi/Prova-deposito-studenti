// components/admin/AdminCityBanner.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, Building2 } from 'lucide-react'

type City = { id: string; name: string; slug: string }

export function AdminCityBanner({ cities }: { cities: City[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentCity = searchParams.get('city') ?? ''

  function handleCityChange(slug: string) {
    if (!slug) return
    router.push(`${pathname}?city=${slug}`)
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-center gap-4">
      <Building2 className="w-4 h-4 text-amber-700 shrink-0" />
      <span className="text-sm font-medium text-amber-800 shrink-0">Gestione città:</span>
      <select
        value={currentCity}
        onChange={e => handleCityChange(e.target.value)}
        className="text-sm border border-amber-300 rounded-md px-2 py-1 bg-white text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
      >
        <option value="">— Seleziona città —</option>
        {cities.map(c => (
          <option key={c.id} value={c.slug}>{c.name}</option>
        ))}
      </select>
      <Link
        href="/admin"
        className="ml-auto flex items-center gap-1 text-sm text-amber-700 hover:text-amber-900 hover:underline"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        Pannello admin
      </Link>
    </div>
  )
}
