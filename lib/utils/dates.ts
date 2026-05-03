import { format, parseISO, isAfter, isBefore, isToday } from 'date-fns'
import { it } from 'date-fns/locale'

export function formatItalianDate(dateString: string): string {
  return format(parseISO(dateString), 'd MMMM yyyy', { locale: it })
}

export function formatItalianDateShort(dateString: string): string {
  return format(parseISO(dateString), 'd MMM yyyy', { locale: it })
}

export function formatItalianDateTime(dateString: string): string {
  return format(parseISO(dateString), "d MMMM yyyy 'alle' HH:mm", { locale: it })
}

export function formatTimeSlot(start: string, end: string): string {
  return `${start.slice(0, 5)} – ${end.slice(0, 5)}`
}

export function isDatePast(dateString: string): boolean {
  return isBefore(parseISO(dateString), new Date())
}

export function isDateToday(dateString: string): boolean {
  return isToday(parseISO(dateString))
}

export function isDateFuture(dateString: string): boolean {
  return isAfter(parseISO(dateString), new Date())
}
