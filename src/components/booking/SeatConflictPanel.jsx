import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import { SeatChips } from './ReviewDetails.jsx'

function SeatConflictPanel({ message, unavailableSeats, seatMapUrl }) {
  return (
    <section
      aria-labelledby="seat-conflict-title"
      className="mx-auto flex max-w-2xl flex-col gap-6 rounded-xl border border-outline-variant bg-surface p-6 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-error-container text-on-error-container">
          <Icon name="event_busy" className="text-[24px]" />
        </span>
        <div className="flex flex-col gap-1">
          <span className="text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] text-error uppercase">Seat conflict detected</span>
          <h2 id="seat-conflict-title" className="font-sans text-2xl leading-[30px] font-bold tracking-[-0.01em]">
            Reservation not completed
          </h2>
          <p role="alert" className="text-sm leading-5 text-muted">
            {message ?? 'Some of your seats were just reserved by another guest.'} No reservation was created.
          </p>
        </div>
      </div>

      {unavailableSeats.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
          <h3 className="font-sans text-sm leading-5 font-semibold">No longer available</h3>
          <SeatChips seats={unavailableSeats} tone="unavailable" />
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button variant="primary" to={seatMapUrl}>
          <Icon name="event_seat" className="text-[18px]" />
          Return to Seat Map
        </Button>
        <Button to="/events">Browse other events</Button>
      </div>
    </section>
  )
}

export default SeatConflictPanel
