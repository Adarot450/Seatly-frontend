import InfoPage, { InfoSection } from '../components/layout/InfoPage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { HOLD_DURATION_MS } from '../lib/seatHolds.js'
import { MAX_SEATS_PER_BOOKING } from '../lib/seats.js'

const topics = [
  {
    title: 'Booking',
    questions: [
      ['How do I book a seat?', 'Open an event, choose Book Seats, tap the seats you want on the plan, review them and confirm. You need an account to reserve.'],
      ['How many seats can I take at once?', `Up to ${MAX_SEATS_PER_BOOKING} seats in one booking.`],
      ['Do I pay online?', 'Seatly is a student project, so no payment is taken. Prices are shown for the demo and there are no booking fees.'],
    ],
  },
  {
    title: 'Seat holds',
    questions: [
      ['What is a seat hold?', `Seats you pick are held for ${HOLD_DURATION_MS / 60_000} minutes while you finish checking out.`],
      ['Is a held seat guaranteed?', 'No. Holds are simulated inside your own browser. A seat is yours only once the booking is confirmed.'],
      ['What if someone else confirms first?', 'You will be told which seat was taken so you can pick another one.'],
    ],
  },
  {
    title: 'Cancellation',
    questions: [
      ['Can I cancel a booking?', 'Yes. Open My Bookings and cancel any time before the event starts. The seats go back on sale.'],
      ['Can I cancel after the event starts?', 'No. Bookings can no longer be cancelled once the event has started.'],
    ],
  },
  {
    title: 'QR tickets',
    questions: [
      ['Where is my ticket?', 'In My Bookings. Open a booking to see its QR code, save it or print it.'],
      ['How is it checked?', 'Staff scan the QR code at the entrance. A cancelled booking’s ticket is no longer valid.'],
    ],
  },
]

function HelpPage() {
  return (
    <InfoPage eyebrow="Help centre" title="Questions, answered" lead="Everything about booking, seat holds, cancellations and your QR ticket.">
      {topics.map(({ title, questions }) => (
        <InfoSection key={title} title={title}>
          {questions.map(([question, answer]) => (
            <details key={question} className="group rounded-xl border border-outline-variant bg-surface transition-colors open:border-vermilion hover:border-vermilion">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <Icon name="expand_more" className="text-[22px] text-muted motion-safe:transition-transform motion-safe:group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-sm text-muted motion-safe:animate-page-enter">{answer}</p>
            </details>
          ))}
        </InfoSection>
      ))}
    </InfoPage>
  )
}

export default HelpPage
