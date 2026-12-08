import { formatPrice } from '../../lib/format.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import HoldCountdown from './HoldCountdown.jsx'

function ReviewSummary({ ticketPrice, seatCount, holdExpiresAt, isSubmitting, error, onConfirm }) {
  const total = seatCount * ticketPrice

  return (
    <aside
      aria-label="Reservation summary"
      className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6 lg:sticky lg:top-[96px]"
    >
      <h2 className="font-sans text-lg leading-[26px] font-semibold">Reservation Summary</h2>

      <HoldCountdown expiresAt={holdExpiresAt} />

      <dl className="flex flex-col gap-2 border-y border-outline-variant py-4">
        <div className="flex items-center justify-between gap-2 text-xs leading-4 text-muted">
          <dt>
            {seatCount} × Standard Seat ({formatPrice(ticketPrice)})
          </dt>
          <dd className="font-mono font-semibold text-espresso tabular-nums">{formatPrice(total)}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="font-sans text-base font-semibold">Total Reserved</dt>
          <dd className="font-headline text-2xl leading-[30px] font-bold text-vermilion tabular-nums">{formatPrice(total)}</dd>
        </div>
      </dl>

      <div className="flex items-start gap-3 rounded-lg bg-secondary-container/50 p-3 text-on-secondary-container">
        <Icon name="qr_code_2" className="mt-0.5 shrink-0 text-[20px]" />
        <p className="text-xs leading-4">
          Zero service fees. One digital QR ticket for all {seatCount} {seatCount === 1 ? 'seat' : 'seats'} will be issued immediately upon confirmation.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-error-container px-3 py-2 text-xs leading-4 text-on-error-container">
          {error}
        </p>
      )}

      <Button variant="primary" className="w-full" disabled={isSubmitting} onClick={onConfirm}>
        {isSubmitting ? 'Confirming…' : `Confirm Reservation · ${formatPrice(total)}`}
      </Button>
    </aside>
  )
}

export default ReviewSummary
