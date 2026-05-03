import { getCities } from '@/lib/actions/public-data'
import { BookingWizard } from './_components/BookingWizard'
import type { City } from '@/lib/supabase/types'

export default async function PrenotaPage() {
  const cities = await getCities() as City[]
  return <BookingWizard initialCities={cities} />
}
