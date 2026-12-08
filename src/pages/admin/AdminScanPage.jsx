import { Scanner } from '@yudiel/react-qr-scanner'
import { useState } from 'react'
import { getAdminBookings } from '../../api/admin.js'
import { getBooking } from '../../api/bookings.js'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { ticketState } from '../../lib/bookings.js'
import { formatEventDate } from '../../lib/format.js'
import { fieldBase, labelText } from '../../lib/formStyles.js'
import { bookingCode, formatSeatList, parseTicketCode } from '../../lib/seats.js'

const VERDICTS = {
  valid: { icon: 'verified_user', title: 'Valid ticket', tone: 'border-nile-teal bg-secondary-container text-on-secondary-container' },
  cancelled: { icon: 'block', title: 'Cancelled. Do not admit.', tone: 'border-error bg-error-container text-on-error-container' },
  past: { icon: 'event_busy', title: 'This event has already taken place', tone: 'border-on-warning-container/40 bg-warning-container text-on-warning-container' },
  missing: { icon: 'search_off', title: 'No booking found', tone: 'border-outline-variant bg-surface-container-low text-espresso' },
  unreadable: { icon: 'error', title: "This isn't a Seatly ticket code", tone: 'border-outline-variant bg-surface-container-low text-espresso' },
}

// The booking endpoint has no holder details, so look the booking up in the admin list for its event.
async function findHolder(booking, token) {
  for (let page = 1; ; page += 1) {
    const result = await getAdminBookings({ eventId: booking.eventId, pageNumber: page, pageSize: 50 }, { token })
    const match = result.items.find((item) => item.bookingId === booking.bookingId)
    if (match || page >= result.totalPages) return match ?? null
  }
}

function ScanResult({ result }) {
  const verdict = VERDICTS[result.kind]
  const { booking, holder } = result

  return (
    <section className={`flex flex-col gap-4 rounded-xl border-2 p-6 ${verdict.tone}`}>
      <div className="flex items-center gap-3">
        <Icon name={verdict.icon} className="text-[32px]" />
        <div>
          <h2 className="text-2xl leading-[30px] font-bold">{verdict.title}</h2>
          <p className="font-mono text-sm">{booking ? bookingCode(booking.bookingId) : result.code}</p>
        </div>
      </div>
      {booking && (
        <dl className="grid grid-cols-1 gap-3 rounded-lg bg-surface p-4 text-espresso sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted">Event</dt>
            <dd className="font-semibold">{booking.eventTitle}</dd>
            <dd className="text-sm text-muted">
              {booking.eventLocation}, {formatEventDate(booking.eventDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Admits</dt>
            <dd className="font-semibold">
              {booking.seats.length} · <span className="font-mono">{formatSeatList(booking.seats)}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Ticket holder</dt>
            <dd className="font-semibold">{holder ? holder.clientName : 'Not available'}</dd>
            {holder && <dd className="text-sm text-muted">{holder.clientEmail}</dd>}
          </div>
        </dl>
      )}
    </section>
  )
}

function AdminScanPage() {
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const [isCameraOn, setIsCameraOn] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [result, setResult] = useState(null)

  const checkTicket = async (text) => {
    const bookingId = parseTicketCode(text)
    if (!bookingId) {
      setResult({ kind: 'unreadable', code: text })
      return
    }
    setIsChecking(true)
    try {
      const booking = await getBooking(bookingId, { token })
      const holder = await findHolder(booking, token).catch(() => null)
      setResult({ kind: ticketState(booking, Date.now()), booking, holder })
    } catch (error) {
      if (error.status === 404) setResult({ kind: 'missing', code: bookingCode(bookingId) })
      else if (error.status === 401) expireSession(token)
      else toast.error(error.message, { title: "Couldn't check the ticket" })
    } finally {
      setIsChecking(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const code = new FormData(event.currentTarget).get('code')
    if (code.trim()) checkTicket(code)
  }

  const handleCameraError = (error) => {
    setIsCameraOn(false)
    toast.error(error.message, { title: "Couldn't start the camera" })
  }

  return (
    <>
      <AdminPageHeader title="Scan tickets" description="Check a ticket at the door by scanning its QR code or typing its ticket number." />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section aria-label="Scanner" className="flex flex-col gap-5 rounded-xl border border-outline-variant bg-surface p-6">
          {isCameraOn ? (
            <Scanner
              onScan={(codes) => codes[0] && checkTicket(codes[0].rawValue)}
              onError={handleCameraError}
              formats={['qr_code']}
              paused={isChecking}
              sound={false}
              classNames={{ container: 'aspect-square w-full overflow-hidden rounded-lg bg-night' }}
            />
          ) : (
            <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-lg bg-surface-container-low p-6 text-center">
              <Icon name="qr_code_scanner" className="text-[48px] text-vermilion" />
              <p className="max-w-xs text-sm text-muted">Point the camera at the QR code on the guest's ticket.</p>
              <Button variant="primary" onClick={() => setIsCameraOn(true)}>
                <Icon name="photo_camera" className="text-[18px]" />
                Start camera
              </Button>
            </div>
          )}
          {isCameraOn && (
            <Button onClick={() => setIsCameraOn(false)} className="self-start">
              Stop camera
            </Button>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-1 border-t border-outline-variant pt-5">
            <label htmlFor="ticket-code" className={labelText}>
              Ticket number
            </label>
            <div className="flex gap-2">
              <input
                id="ticket-code"
                name="code"
                placeholder="STL-00012"
                autoComplete="off"
                className={`${fieldBase} px-3 font-mono uppercase`}
              />
              <Button type="submit" variant="primary" disabled={isChecking}>
                {isChecking ? 'Checking…' : 'Check ticket'}
              </Button>
            </div>
          </form>
        </section>

        <div aria-live="polite">
          {result ? (
            <ScanResult result={result} />
          ) : (
            <p className="rounded-xl border border-dashed border-outline-variant p-6 text-sm text-muted">
              The result appears here: valid, cancelled, event already passed or not found.
            </p>
          )}
        </div>
      </div>
    </>
  )
}

export default AdminScanPage
