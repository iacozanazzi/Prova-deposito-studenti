import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()

  // Must be authenticated
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ valid: false, error: 'Non autenticato.' }, { status: 401 })
  }

  const { code } = await request.json()
  if (!code) {
    return NextResponse.json({ valid: false, error: 'Codice mancante.' }, { status: 400 })
  }

  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('discount_codes')
    .select('id, discount_type, discount_value, max_uses, used_count, valid_from, valid_until')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .single()

  if (error || !data) {
    return NextResponse.json({ valid: false, error: 'Codice non valido.' })
  }

  if (data.valid_from && data.valid_from > today) {
    return NextResponse.json({ valid: false, error: 'Codice non ancora attivo.' })
  }

  if (data.valid_until && data.valid_until < today) {
    return NextResponse.json({ valid: false, error: 'Codice scaduto.' })
  }

  if (data.max_uses !== null && data.used_count >= data.max_uses) {
    return NextResponse.json({ valid: false, error: 'Codice esaurito.' })
  }

  return NextResponse.json({
    valid: true,
    id: data.id,
    type: data.discount_type,
    value: data.discount_value,
  })
}
