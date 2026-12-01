import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import CancelBookingDialog from '../components/bookings/CancelBookingDialog.jsx'
import MyBookingCard, { MyBookingCardSkeleton } from '../components/bookings/MyBookingCard.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useMyBookings } from '../hooks/useMyBookings.js'
import { bookingCode } from '../lib/seats.js'

const TABS = [
  { id: 'upcoming', label: 'Upcoming', empty: 'No upcoming reservations', hint: 'Seats you reserve for future events will show up here.' },
  { id: 'past', label: 'Past', empty: 'No past events yet', hint: 'Events you attended will move here once they start.' },
  { id: 'cancelled', label: 'Cancelled', empty: 'No cancelled reservations', hint: 'Reservations you cancel will be listed here.' },
]

const byEventDate = (a, b) => new Date(a.eventDate) - new Date(b.eventDate)

function groupBookings(bookings, now) {
  const groups = { upcoming: [], past: [], cancelled: [] }
  for (const booking of bookings) {
    if (booking.status === 'Cancelled') groups.cancelled.push(booking)
    else if (new Date(booking.eventDate).getTime() > now) groups.upcoming.push(booking)
    else groups.past.push(booking)
  }
  groups.upcoming.sort(byEventDate)
  groups.past.sort((a, b) => byEventDate(b, a))
  return groups
}

function normalizeTab(value) {
  return TABS.some((tab) => tab.id === value) ? value : 'upcoming'
}

function BookingTabs({ activeTab, counts, onChange }) {
  const tabRefs = useRef({})

  const handleKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const index = TABS.findIndex((tab) => tab.id === activeTab)
    const next = TABS[(index + step + TABS.length) % TABS.length].id
    onChange(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div role="tablist" aria-label="Booking status" className="flex items-center gap-6 overflow-x-auto border-b border-outline-variant">
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[tab.id] = node
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls="bookings-panel"
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={handleKeyDown}
            className={`border-b-2 pb-3 text-sm font-semibold tracking-[0.01em] whitespace-nowrap transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/40 ${
              isActive ? 'border-vermilion text-vermilion' : 'border-transparent text-muted hover:text-espresso'
            }`}
          >
            {tab.label}
            {counts && <span className="tabular-nums"> ({counts[tab.id]})</span>}
          </button>
        )
      })}
    </div>
  )
}

function NoBookingsYet() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-outline-variant bg-white px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-surface-container text-vermilion">
        <Icon name="confirmation_number" className="text-[32px]" />
      </span>
      <h2 className="text-2xl leading-[30px] font-bold">No reservations yet</h2>
      <p className="max-w-md text-base leading-6 text-muted">
        When you reserve cinema seats, concert tickets, or conference passes on Seatly, your digital QR tickets will appear right here.
      </p>
      <Button variant="primary" to="/events" className="mt-2 px-6">
        Browse Active Events
        <Icon name="arrow_forward" className="text-[18px]" />
      </Button>
    </section>
  )
}

function MyBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = normalizeTab(searchParams.get('tab'))
  const { bookings, error, isLoading, reload, replaceBooking } = useMyBookings()
  const [now] = useState(() => Date.now())
  const [bookingToCancel, setBookingToCancel] = useState(null)
  const [notice, setNotice] = useState(null)

  const groups = useMemo(() => (bookings ? groupBookings(bookings, now) : null), [bookings, now])
  const counts = groups && Object.fromEntries(TABS.map((tab) => [tab.id, groups[tab.id].length]))
  const tab = TABS.find((t) => t.id === activeTab)

  const changeTab = (next) => {
    setNotice(null)
    setSearchParams(next === 'upcoming' ? {} : { tab: next }, { replace: true })
  }

  const handleCancelled = (updated) => {
    replaceBooking(updated)
    setBookingToCancel(null)
    setNotice(`Reservation #${bookingCode(updated.bookingId)} was cancelled and its seats were released.`)
  }

  const handleStale = () => {
    setBookingToCancel(null)
    setNotice('That reservation had already been cancelled. Your list has been refreshed.')
    reload()
  }

  let content
  if (error) {
    content = (
      <StatusPanel icon="error" title="We couldn't load your bookings">
        <p className="text-sm text-muted">{error.message}</p>
        <Button onClick={reload}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else if (isLoading) {
    content = (
      <div className="flex flex-col gap-4">
        <MyBookingCardSkeleton />
        <MyBookingCardSkeleton />
      </div>
    )
  } else if (bookings.length === 0) {
    content = <NoBookingsYet />
  } else {
    const items = groups[activeTab]
    content = (
      <>
        <BookingTabs activeTab={activeTab} counts={counts} onChange={changeTab} />
        <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} className="flex flex-col gap-4">
          {items.length === 0 ? (
            <StatusPanel icon="confirmation_number" title={tab.empty}>
              <p className="text-sm text-muted">{tab.hint}</p>
              {activeTab === 'upcoming' && <Button to="/events">Browse events</Button>}
            </StatusPanel>
          ) : (
            items.map((booking) => (
              <MyBookingCard
                key={booking.bookingId}
                booking={booking}
                isPast={activeTab === 'past'}
                onCancel={setBookingToCancel}
              />
            ))
          )}
        </div>
      </>
    )
  }

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">Customer Account</span>
        <h1 className="text-3xl leading-[38px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[44px] lg:tracking-[-0.015em]">
          My Bookings
        </h1>
      </div>

      <div aria-live="polite" className="contents">
        {notice && (
          <p className="flex items-center gap-2 rounded-lg bg-secondary-container px-4 py-3 text-sm text-on-secondary-container">
            <Icon name="check_circle" className="text-[18px]" />
            {notice}
          </p>
        )}
      </div>

      {content}

      {bookingToCancel && (
        <CancelBookingDialog
          booking={bookingToCancel}
          onClose={() => setBookingToCancel(null)}
          onCancelled={handleCancelled}
          onStale={handleStale}
        />
      )}
    </div>
  )
}

export default MyBookingsPage
