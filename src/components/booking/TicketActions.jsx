import { toPng } from 'html-to-image'
import { useState } from 'react'
import { useToast } from '../../hooks/useToast.js'
import { bookingCode } from '../../lib/seats.js'
import { bookingCalendarFile, downloadFile } from '../../lib/ticket.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

// A blank pixel stands in for an event photo the browser isn't allowed to copy.
const BLANK_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function TicketActions({ booking, ticketRef, canAddToCalendar }) {
  const toast = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const code = bookingCode(booking.bookingId)

  const downloadImage = async () => {
    setIsSaving(true)
    try {
      const image = await toPng(ticketRef.current, { pixelRatio: 2, cacheBust: true, imagePlaceholder: BLANK_IMAGE })
      downloadFile(image, `seatly-ticket-${code}.png`)
      toast.success(`Saved as seatly-ticket-${code}.png.`, { title: 'Ticket downloaded' })
    } catch {
      toast.error('Try Print / Save as PDF instead.', { title: "We couldn't create the ticket image" })
    } finally {
      setIsSaving(false)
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
      <Button variant="primary" onClick={downloadImage} disabled={isSaving}>
        <Icon name="download" className="text-[18px]" />
        {isSaving ? 'Preparing image…' : 'Download ticket'}
      </Button>
      <Button onClick={() => window.print()}>
        <Icon name="print" className="text-[18px]" />
        Print / Save as PDF
      </Button>
      {canAddToCalendar && (
        <Button onClick={addToCalendar}>
          <Icon name="calendar_add_on" className="text-[18px]" />
          Add to calendar
        </Button>
      )}
    </div>
  )
}

export default TicketActions
