import { Resend } from 'resend'
import { ORDER_STATUS_CONFIG } from './constants'
import type { OrderStatus } from '@/lib/supabase/types'

const FROM = process.env.EMAIL_FROM ?? 'Deposito Studenti <noreply@depositostudenti.it>'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://depositostudenti.it'

function getResend() {
  if (!process.env.RESEND_API_KEY) return null
  return new Resend(process.env.RESEND_API_KEY)
}

/** Notify student when manager changes order status */
export async function notifyStatusChange({
  studentEmail,
  studentName,
  orderId,
  newStatus,
}: {
  studentEmail: string
  studentName: string
  orderId: string
  newStatus: OrderStatus
}) {
  const resend = getResend()
  if (!resend) return
  const config = ORDER_STATUS_CONFIG[newStatus]
  const shortId = orderId.slice(0, 8).toUpperCase()
  const orderUrl = `${APP_URL}/ordini/${orderId}`

  await resend.emails.send({
    from: FROM,
    to: studentEmail,
    subject: `Ordine #${shortId} — ${config.label}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="color:#1A5FDB;margin-bottom:8px">Deposito Studenti</h2>
        <p>Ciao ${studentName},</p>
        <p>Lo stato del tuo ordine <strong>#${shortId}</strong> è stato aggiornato:</p>
        <div style="background:#F0F4FF;border-radius:8px;padding:16px;margin:16px 0;text-align:center">
          <span style="font-size:18px;font-weight:700;color:#1A5FDB">${config.label}</span>
          <p style="color:#555;margin:8px 0 0">${config.description}</p>
        </div>
        <a href="${orderUrl}" style="display:inline-block;background:#1A5FDB;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">
          Vedi ordine
        </a>
        <p style="color:#999;font-size:12px;margin-top:24px">Deposito Studenti · paghi alla riconsegna</p>
      </div>
    `,
  }).catch(() => {}) // best-effort
}

/** Notify recipient when a new message arrives in an order thread */
export async function notifyNewMessage({
  recipientEmail,
  recipientName,
  senderName,
  orderId,
  messagePreview,
}: {
  recipientEmail: string
  recipientName: string
  senderName: string
  orderId: string
  messagePreview: string
}) {
  const resend = getResend()
  if (!resend) return
  const shortId = orderId.slice(0, 8).toUpperCase()
  // Manager sees order at /gestione/ordini/..., student at /ordini/...
  // We don't know role here — send student URL (manager usually doesn't need email)
  const orderUrl = `${APP_URL}/ordini/${orderId}`

  await resend.emails.send({
    from: FROM,
    to: recipientEmail,
    subject: `Nuovo messaggio ordine #${shortId}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="color:#1A5FDB;margin-bottom:8px">Deposito Studenti</h2>
        <p>Ciao ${recipientName},</p>
        <p><strong>${senderName}</strong> ti ha inviato un messaggio riguardo all'ordine <strong>#${shortId}</strong>:</p>
        <div style="background:#F0F4FF;border-radius:8px;padding:16px;margin:16px 0;border-left:4px solid #1A5FDB">
          <p style="margin:0;color:#333">${messagePreview.slice(0, 200)}${messagePreview.length > 200 ? '…' : ''}</p>
        </div>
        <a href="${orderUrl}" style="display:inline-block;background:#1A5FDB;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">
          Rispondi
        </a>
        <p style="color:#999;font-size:12px;margin-top:24px">Deposito Studenti · paghi alla riconsegna</p>
      </div>
    `,
  }).catch(() => {}) // best-effort
}
