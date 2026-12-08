import { toJpeg, toPng } from 'html-to-image'
import { useState } from 'react'
import { useToast } from '../../hooks/useToast.js'
import { bookingCode } from '../../lib/seats.js'
import { bookingCalendarFile, downloadFile, saveTicketPdf } from '../../lib/ticket.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

// A blank pixel stands in for an event photo the browser isn't allowed to copy.
const BLANK_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function TicketActions({ booking, ticketRef, canAddToCalendar, flipped, onFlip }) {
  const toast = useToast()
  const [saving, setSaving] = useState(null)
  const code = bookingCode(booking.bookingId)

  const captureOptions = { pixelRatio: 2, cacheBust: true, imagePlaceholder: BLANK_IMAGE }
  const captureTicket = () => toPng(ticketRef.current, captureOptions)

  const downloadPdf = async () => {
    setSaving('pdf')
    try {
      // JPEG on the white page keeps the PDF small; a PNG of the same ticket comes out around 7 MB.
      const image = await toJpeg(ticketRef.current, { ...captureOptions, quality: 0.92, backgroundColor: '#ffffff' })
      await saveTicketPdf(image, { filename: `seatly-ticket-${code}.pdf`, title: `${booking.eventTitle} · ${code}` })
      toast.success(`Saved as seatly-ticket-${code}.pdf.`, { title: 'Ticket downloaded' })
    } catch {
      toast.error('Try Print instead and choose Save as PDF.', { title: "We couldn't create the PDF" })
    } finally {
      setSaving(null)
    }
  }

  const downloadImage = async () => {
    setSaving('image')
    try {
      downloadFile(await captureTicket(), `seatly-ticket-${code}.png`)
      toast.success(`Saved as seatly-ticket-${code}.png.`, { title: 'Ticket image saved' })
    } catch {
      toast.error('Try the PDF download instead.', { title: "We couldn't create the ticket image" })
    } finally {
      setSaving(null)
    }
  }

  const addToCalendar = () => {
    const url = URL.createObjectURL(new Blob([bookingCalendarFile(booking)], { type: 'text/calendar' }))
    downloadFile(url, `seatly-${code}.ics`)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Open the downloaded file to add the event to your calendar.', { title: 'Calendar file ready' })
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="primary" onClick={downloadPdf} disabled={saving !== null}>
        <Icon name="picture_as_pdf" className="text-[18px]" />
        {saving === 'pdf' ? 'Preparing PDF…' : 'Download PDF'}
      </Button>
      <Button onClick={downloadImage} disabled={saving !== null}>
        <Icon name="download" className="text-[18px]" />
        {saving === 'image' ? 'Preparing image…' : 'Save image'}
      </Button>
      <Button onClick={() => window.print()}>
        <Icon name="print" className="text-[18px]" />
        Print
      </Button>
      {canAddToCalendar && (
        <Button onClick={addToCalendar}>
          <Icon name="calendar_add_on" className="text-[18px]" />
          Add to calendar
        </Button>
      )}
      <Button onClick={onFlip} aria-pressed={flipped}>
        <Icon name="flip" className="text-[18px]" />
        {flipped ? 'Show front' : 'Flip ticket'}
      </Button>
    </div>
  )
}

export default TicketActions
