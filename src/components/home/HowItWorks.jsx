import { motion } from 'motion/react'
import Reveal from '../motion/Reveal.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

const steps = [
  { icon: 'search', title: 'Choose a show', text: 'Search, filter by date or category, or tap what is on this weekend.' },
  { icon: 'event_seat', title: 'Pick your seats', text: 'See the real plan of the hall and take the exact seats you want.' },
  { icon: 'qr_code_2', title: 'Scan and walk in', text: 'Your QR ticket is ready the moment you confirm. Show it at the door.' },
]

function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="theme-fixed bg-night text-blush">
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <h2 id="how-heading" className="mb-12 text-4xl leading-none font-extrabold tracking-[-0.02em] text-white lg:text-6xl">
            Three steps to your seat
          </h2>
        </Reveal>
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: 'easeInOut' }}
          className="mb-8 h-0.5 origin-left bg-gradient-to-r from-brand-red via-brand-red/50 to-transparent"
        />
        <ol className="grid gap-10 md:grid-cols-3">
          {steps.map(({ icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={0.2 + i * 0.18}>
              <div className="flex items-center justify-between">
                <span className="font-headline text-8xl leading-none font-extrabold text-brand-red">0{i + 1}</span>
                <Icon name={icon} className="text-[40px] text-white/40" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-white">{title}</h3>
              <p className="mt-2 max-w-xs text-sm text-blush/75">{text}</p>
            </Reveal>
          ))}
        </ol>
        <Button to="/events" variant="primary" className="mt-12">
          Browse events
          <Icon name="arrow_forward" className="text-[18px]" />
        </Button>
      </div>
    </section>
  )
}

export default HowItWorks
