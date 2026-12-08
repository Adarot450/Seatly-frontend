import { Link } from 'react-router'
import InfoPage, { InfoSection } from '../components/layout/InfoPage.jsx'
import Icon from '../components/ui/Icon.jsx'

const steps = [
  { icon: 'search', title: 'Choose a show', text: 'Browse or search what is coming up.', to: '/events' },
  { icon: 'event_seat', title: 'Pick your seats', text: 'Choose exact seats on the hall plan.', to: '/categories' },
  { icon: 'qr_code_2', title: 'Scan and walk in', text: 'Your QR ticket waits in My Bookings.', to: '/bookings' },
]

// Names as they appear in the project's commit history.
const team = [
  ['Abdulrahman Sorour', 'Frontend'],
  ['Adarot450', 'Frontend'],
  ['Yassin Amr', 'Backend'],
  ['nejar-mahmoud', 'Backend'],
]

const tech = [
  ['Frontend', ['React', 'Vite', 'React Router', 'Tailwind CSS', 'Motion', 'cmdk']],
  ['Backend', ['ASP.NET Core', 'Entity Framework Core', 'PostgreSQL', 'JWT sign-in', 'BCrypt']],
]

const card = 'rounded-xl border border-outline-variant bg-surface p-5'

function AboutPage() {
  return (
    <InfoPage eyebrow="About Seatly" title="Built so you get the exact seat" lead="A third-year web development project: event ticketing for Egypt, from the poster to the door.">
      <InfoSection title="The story">
        <p className="text-muted">
          Buying a ticket should not mean hoping for a good spot. Seatly shows the real plan of the hall, lets you choose
          your seats and hands you a QR ticket that staff can scan at the entrance. Organisers get a dashboard to manage
          events and follow bookings.
        </p>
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
            <li key={name} className={card}>
              <p className="font-semibold">{name}</p>
              <p className="text-sm text-muted">{role}</p>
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
    </InfoPage>
  )
}

export default AboutPage
