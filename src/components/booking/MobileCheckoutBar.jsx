import { formatPrice } from '../../lib/format.js'
import { formatSeatList } from '../../lib/seats.js'
import Button from '../ui/Button.jsx'
import HoldCountdown from './HoldCountdown.jsx'

// On small screens the sidebar summary is replaced by this bar, so the total and the next step never scroll away.
function MobileCheckoutBar({ selectedSeats, price, holdExpiresAt, onReview }) {
  const count = selectedSeats.length
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] short:pt-1.5 short:pb-1.5 lg:hidden">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm leading-5 text-muted">
            {count === 0 ? 'No seats chosen yet' : `${count} ${count === 1 ? 'seat' : 'seats'}: ${formatSeatList(selectedSeats)}`}
          </p>
          <div className="flex items-baseline gap-3">
            <p className="font-headline text-xl leading-7 font-bold text-espresso tabular-nums">{formatPrice(count * price)}</p>
            {count > 0 && <HoldCountdown expiresAt={holdExpiresAt} compact />}
          </div>
        </div>
        <Button variant="primary" disabled={count === 0} onClick={onReview} className="shrink-0">
          Review seats
        </Button>
      </div>
    </div>
  )
}

export default MobileCheckoutBar
