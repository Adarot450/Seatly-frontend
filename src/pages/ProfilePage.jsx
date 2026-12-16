import { useMemo, useState } from 'react'
import EventImage from '../components/home/EventImage.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useMyBookings } from '../hooks/useMyBookings.js'
import { groupBookings, isAccessError } from '../lib/bookings.js'
import { formatEventDate, formatMonthYear, formatPrice } from '../lib/format.js'
import { bookingCode, formatSeatList } from '../lib/seats.js'

const ROLE_LABELS = { Client: 'Customer', Admin: 'Administrator' }

const card = 'rounded-xl border border-outline-variant bg-surface'
const eyebrow = 'text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] uppercase'

function StatTile({ value, label }) {
  return (
    <div className="rounded-lg bg-surface-container-low p-3">
      <span className="block font-headline text-2xl leading-8 font-bold tabular-nums">{value ?? '–'}</span>
      <span className="text-sm text-muted">{label}</span>
    </div>
  )
}

function IdentityCard({ user, stats, isAdmin, onSignOut }) {
  return (
    <section aria-labelledby="profile-name" className={`${card} flex flex-col items-center gap-4 p-8 text-center`}>
      <Avatar name={user.fullName} size="lg" className="border-2 border-outline-variant" />
      <div className="flex flex-col gap-0.5">
        <h1 id="profile-name" className="text-2xl leading-[30px] font-bold break-words">
          {user.fullName}
        </h1>
        <p className="text-sm break-all text-muted">{user.email}</p>
        {user.createdAt && <p className="text-sm text-muted">Member since {formatMonthYear(user.createdAt)}</p>}
      </div>

      {isAdmin ? (
        <Button variant="primary" to="/admin" className="w-full">
          <Icon name="dashboard" className="text-[18px]" />
          Open Admin Portal
        </Button>
      ) : (
        <>
          <div className="grid w-full grid-cols-2 gap-2 border-t border-outline-variant pt-4" aria-busy={!stats}>
            <StatTile value={stats?.upcoming} label="Upcoming Events" />
            <StatTile value={stats?.seatsReserved} label="Seats Reserved" />
          </div>
          <Button variant="primary" to="/bookings" className="w-full">
            <Icon name="confirmation_number" className="text-[18px]" />
            View My Bookings
          </Button>
        </>
      )}
      <Button variant="danger" onClick={onSignOut} className="-mt-2 w-full">
        <Icon name="logout" className="text-[18px]" />
        Sign Out
      </Button>
    </section>
  )
}

function DetailField({ label, children, className = '' }) {
  return (
    <div className={`rounded-lg border border-outline-variant bg-surface-container-low p-4 ${className}`}>
      <dt className={`${eyebrow} text-muted`}>{label}</dt>
      <dd className="mt-1 text-base break-words">{children}</dd>
    </div>
  )
}

function PersonalInfo({ user }) {
  return (
    <section aria-labelledby="personal-info-title" className={`${card} flex flex-col gap-6 p-8`}>
      <div className="flex flex-col gap-1">
        <span className={`${eyebrow} text-vermilion`}>Attendee Details</span>
        <h2 id="personal-info-title" className="text-2xl leading-[30px] font-bold">
          Personal Information
        </h2>
        <p className="text-sm text-muted">Your full name appears on all issued digital QR admission tickets.</p>
      </div>
      <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DetailField label="Full Name" className="md:col-span-2">
          <span className="text-lg font-semibold">{user.fullName}</span>
        </DetailField>
        <DetailField label="Email Address">{user.email}</DetailField>
        <DetailField label="Account Type">{ROLE_LABELS[user.role] ?? user.role ?? 'Customer'}</DetailField>
      </dl>
    </section>
  )
}

function UpcomingReservation({ booking, error, isLoading, onRetry }) {
  let content
  if (error) {
    content = (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
        {isAccessError(error) ? (
          <span>Your account can't view bookings here.</span>
        ) : (
          <>
            <span>We couldn't load your reservations. {error.message}</span>
            <Button size="sm" onClick={onRetry}>
              <Icon name="refresh" className="text-[18px]" />
              Try again
            </Button>
          </>
        )}
      </div>
    )
  } else if (isLoading) {
    content = (
      <div aria-hidden="true" className="flex skeleton items-center gap-4 rounded-xl border border-outline-variant p-4">
        <div className="h-24 w-20 shrink-0 rounded-lg bg-surface-container" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-3 w-20 rounded bg-surface-container" />
          <div className="h-5 w-48 max-w-full rounded bg-surface-container" />
          <div className="h-4 w-40 max-w-full rounded bg-surface-container-low" />
        </div>
      </div>
    )
  } else if (!booking) {
    content = (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant px-6 py-10 text-center">
        <Icon name="confirmation_number" className="text-[32px] text-vermilion" />
        <p className="text-sm text-muted">You have no upcoming reservations.</p>
        <Button size="sm" to="/events">
          Browse events
        </Button>
      </div>
    )
  } else {
    content = (
      <article className="flex flex-col gap-4 rounded-xl border border-outline-variant p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <EventImage src={booking.eventImageUrl} alt={booking.eventTitle} className="h-24 w-20 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-mono text-xs text-vermilion">#{bookingCode(booking.bookingId)}</span>
            <h3 className="font-sans text-lg leading-6 font-semibold">{booking.eventTitle}</h3>
            <p className="text-sm text-muted">
              {booking.eventLocation} · <time dateTime={booking.eventDate}>{formatEventDate(booking.eventDate)}</time>
            </p>
            <p className="font-mono text-xs text-muted tabular-nums">
              {formatSeatList(booking.seats)} · {formatPrice(booking.totalPrice)}
            </p>
          </div>
        </div>
        <Button variant="primary" to={`/bookings/${booking.bookingId}`} className="shrink-0">
          <Icon name="qr_code_2" className="text-[18px]" />
          View QR Ticket
        </Button>
      </article>
    )
  }

  return (
    <section aria-labelledby="upcoming-title" aria-busy={isLoading} className={`${card} flex flex-col gap-4 p-8`}>
      <div className="flex items-center justify-between gap-4">
        <h2 id="upcoming-title" className="text-xl leading-7 font-bold">
          Upcoming Reservation
        </h2>
        <Button size="sm" to="/bookings">
          See all
          <Icon name="arrow_forward" className="text-[18px]" />
        </Button>
      </div>
      {content}
    </section>
  )
}

function AdminBookingsShortcut() {
  return (
    <section aria-labelledby="admin-bookings-title" className={`${card} flex flex-col gap-3 p-8`}>
      <h2 id="admin-bookings-title" className="text-xl leading-7 font-bold">
        Reservations
      </h2>
      <p className="text-sm text-muted">Administrators don't hold tickets. Every customer reservation is listed in the admin area.</p>
      <Button size="sm" to="/admin/bookings" className="self-start">
        <Icon name="receipt_long" className="text-[18px]" />
        Manage bookings
      </Button>
    </section>
  )
}

function ProfilePage() {
  const { user, logout } = useAuth()
  const isAdmin = user.role === 'Admin'
  const { bookings, error, isLoading, reload } = useMyBookings()
  const [now] = useState(() => Date.now())

  const upcoming = useMemo(() => (bookings ? groupBookings(bookings, now).upcoming : []), [bookings, now])
  const stats = bookings && {
    upcoming: new Set(upcoming.map((booking) => booking.eventId)).size,
    seatsReserved: upcoming.reduce((total, booking) => total + booking.seats.length, 0),
  }

  return (
    <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
      <aside className="flex flex-col gap-6 lg:col-span-4">
        <IdentityCard user={user} stats={stats} isAdmin={isAdmin} onSignOut={logout} />
      </aside>
      <div className="flex flex-col gap-6 lg:col-span-8">
        <PersonalInfo user={user} />
        {isAdmin ? (
          <AdminBookingsShortcut />
        ) : (
          <UpcomingReservation booking={upcoming[0]} error={error} isLoading={isLoading} onRetry={reload} />
        )}
      </div>
    </div>
  )
}

export default ProfilePage
