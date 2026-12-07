import Icon from '../ui/Icon.jsx'

function heroCopy({ booking, state, isNew, holderName }) {
  const count = booking.seats.length
  const seats = `${count} ${count === 1 ? 'seat' : 'seats'}`
  if (state === 'cancelled') {
    return {
      icon: 'event_busy',
      title: 'Reservation cancelled',
      text: 'The seats were released and this ticket can no longer be used for entry.',
    }
  }
  if (state === 'past') {
    return { icon: 'event', title: 'This event has ended', text: 'Your ticket is kept here for your records.' }
  }
  return {
    icon: 'check',
    title: isNew ? "You're booked" : 'Your ticket',
    text: `${isNew ? `Your ticket for ${seats} has been issued${holderName ? ` to ${holderName}` : ''}. ` : ''}Show the QR code at the ${booking.eventLocation} entrance. One code admits all ${seats}.`,
  }
}

const iconTone = {
  valid: 'bg-secondary-container text-on-secondary-container',
  cancelled: 'bg-error-container text-on-error-container',
  past: 'bg-surface-container text-muted',
}

function ConfirmationHero({ booking, state, isNew, holderName }) {
  const { icon, title, text } = heroCopy({ booking, state, isNew, holderName })

  return (
    <header className="flex items-start gap-4">
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${iconTone[state]}`}>
        <Icon name={icon} className="text-[24px]" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-3xl leading-[38px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[44px]">{title}</h1>
        <p className="text-sm leading-5 text-muted">{text}</p>
      </div>
    </header>
  )
}

export default ConfirmationHero
