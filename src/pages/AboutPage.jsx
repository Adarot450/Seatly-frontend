import { Link } from 'react-router'
import concertPhoto from '../assets/concert-shkoon-cairo.jpg'
import StatsRow from '../components/home/StatsRow.jsx'
import { InfoSection } from '../components/layout/InfoPage.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useHomeEvents } from '../hooks/useHomeEvents.js'

const steps = [
  { icon: 'search', title: 'Choose a show', text: 'Browse or search what is coming up.', to: '/events' },
  { icon: 'event_seat', title: 'Pick your seats', text: 'Choose exact seats on the hall plan.', to: '/categories' },
  { icon: 'qr_code_2', title: 'Scan and walk in', text: 'Your QR ticket waits in My Bookings.', to: '/bookings' },
]

const team = [
  ['Abdulrahman Sorour', 'Frontend'],
  ['Adam Ramy', 'Frontend'],
  ['Yassin Amr', 'Backend'],
  ['Nejar Mahmoud', 'Backend'],
]

const tech = [
  ['Frontend', ['React', 'Vite', 'React Router', 'Tailwind CSS', 'Motion', 'cmdk']],
  ['Backend', ['ASP.NET Core', 'Entity Framework Core', 'PostgreSQL', 'JWT sign-in', 'BCrypt']],
]

const features = [
  { icon: 'event_seat', title: 'The real hall plan', text: 'See every row and take the exact seats you want.' },
  { icon: 'qr_code_2', title: 'QR tickets', text: 'Save, print or show your ticket straight from your phone.' },
  { icon: 'replay', title: 'Easy cancelling', text: 'Plans change. Cancel any time before the event starts.' },
  { icon: 'dashboard', title: 'Tools for organisers', text: 'Manage events, follow bookings and scan tickets at the door.' },
]

const card = 'rounded-xl border border-outline-variant bg-surface p-5'

function AboutPage() {
  const { events } = useHomeEvents()

  return (
    <>
      <header className="theme-fixed relative isolate overflow-hidden bg-night text-blush">
        <img src={concertPhoto} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/80 to-transparent" />
        <Reveal className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:py-28">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase">
            <span aria-hidden="true" className="h-0.5 w-8 bg-brand-red" />
            About Seatly
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl leading-none font-extrabold tracking-[-0.02em] text-balance text-white lg:text-6xl">
            Built so you get the exact seat
          </h1>
          <p className="mt-5 max-w-xl text-lg text-blush/85">
            A third-year web development project: event ticketing for Egypt, from the poster to the door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/events" variant="primary">
              Browse events
              <Icon name="arrow_forward" className="text-[18px]" />
            </Button>
            <Button to="/help">How booking works</Button>
          </div>
        </Reveal>
      </header>

      <StatsRow events={events ?? []} />

      <div className="mx-auto flex max-w-4xl flex-col gap-14 px-4 py-14 sm:px-6 lg:py-20">
      <InfoSection title="The story">
        <p className="text-muted">
          Buying a ticket should not mean hoping for a good spot. Seatly shows the real plan of the hall, lets you choose
          your seats and hands you a QR ticket that staff can scan at the entrance. Organisers get a dashboard to manage
          events and follow bookings.
        </p>
      </InfoSection>

      <InfoSection title="What you get">
        <ul className="grid gap-4 sm:grid-cols-2">
          {features.map(({ icon, title, text }) => (
            <li key={title} className={`${card} flex gap-4`}>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-container text-vermilion">
                <Icon name={icon} className="text-[22px]" />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title="How it works">
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map(({ icon, title, text, to }, i) => (
            <li key={title}>
              <Link to={to} className={`${card} flex h-full flex-col gap-2 shadow-black/10 transition duration-300 hover:border-vermilion hover:shadow-xl motion-safe:hover:-translate-y-1.5`}>
                <span className="flex items-center justify-between">
                  <span className="font-headline text-5xl leading-none font-extrabold text-vermilion">0{i + 1}</span>
                  <Icon name={icon} className="text-[28px] text-muted" />
                </span>
                <span className="font-semibold">{title}</span>
                <span className="text-sm text-muted">{text}</span>
              </Link>
            </li>
          ))}
        </ol>
      </InfoSection>

      <InfoSection title="The team">
        <ul className="grid gap-4 sm:grid-cols-2">
          {team.map(([name, role]) => (
            <li key={name} className={`${card} flex items-center gap-4`}>
              <Avatar name={name} size="lg" className="size-14! text-xl!" />
              <div>
                <p className="font-semibold">{name}</p>
                <p className="text-sm text-muted">{role}</p>
              </div>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title="Built with">
        {tech.map(([area, tools]) => (
          <div key={area} className="flex flex-wrap items-center gap-2">
            <span className="w-24 text-sm font-semibold">{area}</span>
            {tools.map((tool) => (
              <span key={tool} className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-sm">
                {tool}
              </span>
            ))}
          </div>
        ))}
      </InfoSection>
      </div>
    </>
  )
}

export default AboutPage
