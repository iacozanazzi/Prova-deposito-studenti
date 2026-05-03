'use client'

import { useState, useEffect, useRef } from 'react'
import { sendMessage } from '@/lib/actions/messages'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { formatItalianDateTime } from '@/lib/utils/dates'
import { Send } from 'lucide-react'
import { toast } from 'sonner'
import type { Message } from '@/lib/supabase/types'

interface MessageThreadProps {
  messages: Message[]
  currentUserId: string
  orderId: string
}

export function MessageThread({ messages: initialMessages, currentUserId, orderId }: MessageThreadProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Supabase Realtime subscription
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`messages:${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `order_id=eq.${orderId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message
          setMessages(prev => {
            // Avoid duplicate if it's our own message already added optimistically
            if (prev.some(m => m.id === newMsg.id)) return prev
            return [...prev, newMsg]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [orderId])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    setSending(true)
    try {
      await sendMessage(orderId, body)
      setBody('')
    } catch {
      toast.error('Errore invio messaggio')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Message list */}
      <div className="flex flex-col gap-3 max-h-80 lg:max-h-[480px] overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-4">
            Nessun messaggio. Scrivi al tuo manager locale.
          </p>
        )}
        {messages.map(msg => {
          const isOwn = msg.sender_id === currentUserId
          return (
            <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs rounded-2xl px-4 py-2.5 text-sm ${
                  isOwn
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}
              >
                <p>{msg.body}</p>
                <p className={`text-xs mt-1 ${isOwn ? 'text-blue-200' : 'text-gray-400'}`}>
                  {formatItalianDateTime(msg.created_at)}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Send form */}
      <form onSubmit={handleSend} className="flex gap-2">
        <Textarea
          placeholder="Scrivi un messaggio al tuo manager..."
          value={body}
          onChange={e => setBody(e.target.value)}
          rows={2}
          className="flex-1 resize-none"
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend(e as unknown as React.FormEvent)
            }
          }}
        />
        <Button type="submit" size="icon" disabled={sending || !body.trim()} className="h-auto">
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}
