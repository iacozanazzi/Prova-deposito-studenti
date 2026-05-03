import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { ORDER_STATUS_CONFIG, BOX_SIZES } from '@/lib/utils/constants'
import type { BoxSize, OrderStatus } from '@/lib/supabase/types'

function escapeCell(value: string | number | null | undefined): string {
  const s = String(value ?? '')
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

function row(...cells: (string | number | null | undefined)[]): string {
  return cells.map(escapeCell).join(',')
}

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autenticato' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager' || !profile.city_id) {
    return NextResponse.json({ error: 'Permesso negato' }, { status: 403 })
  }

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      id, status, total_price, manager_earnings, discount_amount,
      student_notes, created_at,
      profiles!orders_student_id_fkey(full_name, phone),
      pickup_points(name, address),
      pickup_dates(date, time_slot_start, time_slot_end),
      order_items(box_size, quantity, unit_price, unit_manager_earnings)
    `)
    .eq('city_id', profile.city_id)
    .order('created_at', { ascending: false })

  const lines: string[] = []

  // Header
  lines.push(row(
    'ID ordine',
    'Data prenotazione',
    'Studente',
    'Telefono',
    'Stato',
    'Punto raccolta',
    'Indirizzo',
    'Data ritiro',
    'Scatole (dettaglio)',
    'Totale cliente (€)',
    'Tuo guadagno (€)',
    'Sconto (€)',
    'Note studente',
  ))

  for (const o of orders ?? []) {
    const itemsSummary = (o.order_items ?? [])
      .map((i: { box_size: string; quantity: number }) =>
        `${i.quantity}x ${BOX_SIZES[i.box_size as BoxSize]?.label ?? i.box_size}`
      )
      .join(' + ')

    lines.push(row(
      o.id.slice(0, 8).toUpperCase(),
      new Date(o.created_at).toLocaleDateString('it-IT'),
      o.profiles?.full_name,
      o.profiles?.phone,
      ORDER_STATUS_CONFIG[o.status as OrderStatus]?.label ?? o.status,
      o.pickup_points?.name,
      o.pickup_points?.address,
      o.pickup_dates?.date
        ? new Date(o.pickup_dates.date).toLocaleDateString('it-IT')
        : '',
      itemsSummary,
      o.total_price.toFixed(2).replace('.', ','),
      o.manager_earnings.toFixed(2).replace('.', ','),
      o.discount_amount.toFixed(2).replace('.', ','),
      o.student_notes,
    ))
  }

  const csv = lines.join('\r\n')
  const date = new Date().toISOString().slice(0, 10)

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="ordini-${date}.csv"`,
    },
  })
}
