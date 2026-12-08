import { bookingCode, formatSeatList } from './seats.js'

export function downloadFile(href, filename) {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.click()
}

// A one-page PDF the size of the ticket image, with a small margin. jsPDF is loaded only when asked for.
export async function saveTicketPdf(imageUrl, { filename, title }) {
  const { jsPDF } = await import('jspdf')
  const image = new Image()
  image.src = imageUrl
  await image.decode()
  // The image is captured at 2x, so halve it to get CSS pixels, then convert to points.
  const width = (image.naturalWidth / 2) * 0.75
  const height = (image.naturalHeight / 2) * 0.75
  const margin = 24
  const pdf = new jsPDF({
    orientation: width > height ? 'landscape' : 'portrait',
    unit: 'pt',
    format: [width + margin * 2, height + margin * 2],
  })
  pdf.setProperties({ title, creator: 'Seatly' })
  pdf.addImage(imageUrl, 'JPEG', margin, margin, width, height)
  pdf.save(filename)
}

const icsText =(value) => value.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\n/g, '\\n')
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
