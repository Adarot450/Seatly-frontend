import InfoPage, { InfoSection } from '../components/layout/InfoPage.jsx'

const terms = [
  ['A demo service', 'Seatly is a student project. No money changes hands and a booking here does not give you entry to a real event.'],
  ['Your account', 'Give accurate details, keep your password to yourself and tell the team if you think someone else is using your account.'],
  ['Bookings', 'A seat is reserved only when your booking is confirmed. You can cancel any time before the event starts.'],
  ['Fair use', 'Do not try to disrupt the service, collect other people’s data or hold seats you do not mean to book.'],
  ['Changes', 'Events and these terms may change or be removed while the project is being built.'],
]

const privacy = [
  ['What we store', 'Your full name, email address, a hashed password and your bookings.'],
  ['In your browser', 'Your sign-in session, your light or dark theme and short-lived seat holds are kept in browser storage. There are no advertising or tracking cookies.'],
  ['Outside services', 'Fonts load from Google Fonts, venue maps from Google Maps and some event photos from Wikimedia or YouTube, so those services receive your browser’s request.'],
  ['Your choices', 'Signing out removes the session from your browser. Ask the project team if you want your account removed.'],
  ['Please note', 'Because this is a demo, avoid using a password you rely on anywhere else.'],
]

function LegalPage({ title, lead, sections }) {
  return (
    <InfoPage eyebrow="Legal" title={title} lead={lead}>
      {sections.map(([heading, text]) => (
        <InfoSection key={heading} title={heading}>
          <p className="text-muted">{text}</p>
        </InfoSection>
      ))}
    </InfoPage>
  )
}

export function TermsPage() {
  return <LegalPage title="Terms of use" lead="The short version of the rules for using Seatly." sections={terms} />
}

export function PrivacyPage() {
  return <LegalPage title="Privacy" lead="What Seatly keeps about you, in plain words." sections={privacy} />
}
