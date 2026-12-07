import { bookingCode, formatSeatList } from './seats.js'

export function downloadFile(href, filename) {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.click()
}

const icsText = (value) => value.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\n/g, '\\n')
const icsDate = (value) => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

// A one-event calendar file. The API has no end time, so the entry starts at the event time.
export function bookingCalendarFile(booking) {
  const code = bookingCode(booking.bookingId)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Seatly//Tickets//EN',
    'BEGIN:VEVENT',
    `UID:${code}@seatly`,
    `DTSTAMP:${icsDate(Date.now())}`,
    `DTSTART:${icsDate(booking.eventDate)}`,
    `SUMMARY:${icsText(booking.eventTitle)}`,
    `LOCATION:${icsText(booking.eventLocation)}`,
    `DESCRIPTION:${icsText(`Ticket ${code}. Seats ${formatSeatList(booking.seats)}.`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
