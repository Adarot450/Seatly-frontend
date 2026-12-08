import { formatEventDay, formatEventTime, formatPrice } from '../../lib/format.js'
import { bookingCode, ticketPayload } from '../../lib/seats.js'
import Icon from '../ui/Icon.jsx'
import QrCode from '../ui/QrCode.jsx'

const CATEGORY_THEME = {
  Sports: { icon: 'sports_soccer', band: 'bg-nile-teal' },
  Concerts: { icon: 'music_note', band: 'bg-vermilion' },
  Theatre: { icon: 'theater_comedy', band: 'bg-espresso' },
  Cinema: { icon: 'movie', band: 'bg-aegean-blue' },
}
const DEFAULT_THEME = { icon: 'confirmation_number', band: 'bg-muted' }

const STUB_NOTE = {
  valid: 'Scan at the entrance',
  cancelled: 'Cancelled. This code no longer admits entry.',
  past: 'This event has ended.',
}
const STAMP = { cancelled: 'Void', past: 'Expired' }

function Field({ label, children, className = '' }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${className}`}>
      <dt className="text-xs leading-4 text-muted">{label}</dt>
      <dd className="text-base leading-6 font-semibold">{children}</dd>
    </div>
  )
}

function Ticket({ booking, state, holderName, ref }) {
  const code = bookingCode(booking.bookingId)
  const count = booking.seats.length
  const theme = CATEGORY_THEME[booking.eventCategory] ?? DEFAULT_THEME
  const isValid = state === 'valid'
  const titleId = `ticket-${booking.bookingId}-title`

  return (
    <article
      ref={ref}
      aria-labelledby={titleId}
      className="ticket-print theme-paper group relative w-full text-espresso drop-shadow-[0_12px_28px_rgba(38,24,22,0.14)]"
    >
      <div className="flex flex-col md:flex-row print:flex-row">
        <div className={`ticket-body flex min-w-0 flex-1 flex-col overflow-hidden rounded-t-2xl bg-surface md:rounded-l-2xl md:rounded-tr-none print:rounded-l-2xl ${isValid ? '' : 'grayscale'}`}>
          <div className={`relative flex h-24 items-end justify-between gap-3 px-6 pb-3 text-white sm:px-8 ${theme.band}`}>
            {booking.eventImageUrl && (
              <img src={booking.eventImageUrl} alt="" className="absolute inset-0 size-full object-cover opacity-30 mix-blend-luminosity" />
            )}
            <span className="relative flex items-center gap-1.5 text-sm font-semibold">
              <Icon name={theme.icon} className="text-[18px]" />
              {booking.eventCategory}
            </span>
            <span className="relative font-headline text-xl font-bold">Seatly</span>
          </div>

          <div className="flex flex-1 flex-col gap-6 px-6 pt-6 pb-5 sm:px-8">
            <div className="flex flex-col gap-1">
              <h2 id={titleId} className="text-3xl leading-9 font-bold tracking-[-0.01em] text-balance sm:text-4xl sm:leading-[44px]">
                {booking.eventTitle}
              </h2>
              <p className="flex items-center gap-1 text-sm leading-5 text-muted">
                <Icon name="location_on" className="text-[16px]" />
                {booking.eventLocation}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <Field label="Date">
                <time dateTime={booking.eventDate}>{formatEventDay(booking.eventDate)}</time>
              </Field>
              <Field label="Time">{formatEventTime(booking.eventDate)}</Field>
              <Field label="Admits">
                {count} {count === 1 ? 'guest' : 'guests'}
              </Field>
              {holderName && <Field label="Ticket holder">{holderName}</Field>}
              <Field label="Total">
                <span className="tabular-nums">{formatPrice(booking.totalPrice)}</span>
              </Field>
            </dl>

            <div className="flex flex-col gap-2">
              <h3 className="font-sans text-xs leading-4 font-normal text-muted">Seats</h3>
              <ul className="flex flex-wrap gap-2">
                {booking.seats.map((seat) => (
                  <li
                    key={seat.seatId}
                    className="rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1 font-mono text-sm leading-5 font-semibold"
                  >
                    <span className="sr-only">
                      Row {seat.rowLabel}, seat {seat.seatNumber}
                    </span>
                    <span aria-hidden="true">
                      {seat.rowLabel}
                      {seat.seatNumber}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto flex items-end justify-between gap-4 border-t border-outline-variant pt-4">
              <div className="flex flex-col">
                <span className="text-xs leading-4 text-muted">Ticket no.</span>
                <span className="font-mono text-lg leading-7 font-semibold tracking-[0.08em] text-vermilion">{code}</span>
                <span className="font-mono text-[10px] leading-4 text-muted">Issued {formatEventDay(booking.bookingDate)}</span>
              </div>
              <div aria-hidden="true" className="ticket-barcode h-10 w-28 shrink-0 text-espresso/70 sm:w-40" />
            </div>
          </div>
        </div>

        <div
          className={`ticket-stub flex shrink-0 flex-col items-center justify-center gap-3 rounded-b-2xl border-t-2 border-dashed border-outline-variant bg-surface px-6 py-6 text-center md:w-60 md:rounded-l-none md:rounded-r-2xl md:border-t-0 md:border-l-2 print:w-60 print:rounded-r-2xl print:border-t-0 print:border-l-2 ${
            isValid ? 'transition-transform duration-300 ease-out md:origin-top-left motion-safe:md:group-hover:rotate-2' : ''
          }`}
        >
          <p className="text-xs leading-4 text-muted">
            Admit {count} · {formatEventDay(booking.eventDate)}
          </p>
          <div className="relative">
            <QrCode
              value={ticketPayload(booking.bookingId)}
              label={`Entry QR code for ticket ${code}`}
              className={`size-56 md:size-44 print:size-44 ${isValid ? '' : 'opacity-25'}`}
            />
            {!isValid && (
              <p
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-md border-4 border-error bg-white/70 px-3 font-headline text-4xl font-bold tracking-[0.12em] text-error uppercase"
              >
                {STAMP[state]}
              </p>
            )}
          </div>
          <p className="font-mono text-sm leading-5 font-semibold tracking-[0.08em]">{code}</p>
          <p className={`text-sm leading-5 ${isValid ? 'font-semibold text-nile-teal' : 'text-muted'}`}>{STUB_NOTE[state]}</p>
        </div>
      </div>

    </article>
  )
}

export function TicketSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col overflow-hidden rounded-2xl bg-surface md:flex-row">
      <div className="flex flex-1 flex-col gap-4">
        <div className="h-24 bg-surface-container" />
        <div className="flex flex-col gap-3 p-8">
          <div className="h-9 w-2/3 rounded bg-surface-container" />
          <div className="h-4 w-1/3 rounded bg-surface-container-low" />
          <div className="h-16 rounded bg-surface-container-low" />
        </div>
      </div>
      <div className="h-72 border-t-2 border-dashed border-outline-variant md:h-auto md:w-60 md:border-t-0 md:border-l-2" />
    </div>
  )
}

export default Ticket
