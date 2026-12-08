import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router'
import concertPhoto from '../../assets/concert-shkoon-cairo.jpg'
import Icon from '../ui/Icon.jsx'
import HeroTickets from './HeroTickets.jsx'

const highlights = [
  { icon: 'event_seat', label: 'Exact seats' },
  { icon: 'qr_code_2', label: 'QR tickets' },
  { icon: 'verified_user', label: 'Zero service fees' },
]

const words = ['Your', 'seat', 'is', 'waiting.']

const rise = (delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { type: 'spring', stiffness: 130, damping: 18, delay },
})

function HomeHero({ onSearch, events, isLoading }) {
  const reduced = useReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const { scrollY } = useScroll()
  const photoY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : 140])

  const move = (event) => {
    if (reduced || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - box.left) / box.width - 0.5)
    pointerY.set((event.clientY - box.top) / box.height - 0.5)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch({ search: String(new FormData(event.currentTarget).get('search') ?? '').trim() })
  }

  return (
    <section onPointerMove={move} className="theme-fixed relative isolate overflow-hidden bg-night text-blush">
      <motion.img
        src={concertPhoto}
        alt=""
        style={{ y: photoY }}
        initial={{ scale: 1.15 }}
        animate={{ scale: 1.05 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        className="absolute inset-0 -z-20 size-full object-cover opacity-45"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/80 to-night/30" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-night to-transparent" />
      <div aria-hidden="true" className="absolute -top-40 right-0 -z-10 size-[36rem] rounded-full bg-vermilion/40 blur-3xl motion-safe:animate-glow" />

      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-14 px-4 py-14 sm:px-6 lg:min-h-[680px] lg:grid-cols-2 lg:py-20">
        <div className="flex flex-col gap-7">
          <motion.p {...rise(0)} className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase">
            <span aria-hidden="true" className="h-0.5 w-8 bg-brand-red" />
            Egypt Live Events &amp; Box Office
          </motion.p>
          <h1 aria-label={words.join(' ')} className="text-6xl leading-[0.95] font-extrabold tracking-[-0.03em] text-white sm:text-8xl xl:text-[104px]">
            {words.map((word, i) => (
              <motion.span
                key={word}
                aria-hidden="true"
                {...rise(0.08 + i * 0.08)}
                className={`mr-[0.22em] inline-block ${i === words.length - 1 ? 'bg-gradient-to-r from-[#ff8a73] to-[#e0402c] bg-clip-text pr-1 text-transparent' : ''}`}
              >
                {word}
              </motion.span>
            ))}
          </h1>
          <motion.p {...rise(0.42)} className="max-w-md text-lg text-pretty text-blush/85">
            Pick the exact seat on the plan, get a QR ticket in seconds and pay no service fees. Concerts, derbies,
            cinema and more across Egypt.
          </motion.p>

          <motion.form
            {...rise(0.5)}
            role="search"
            onSubmit={handleSubmit}
            className="flex max-w-lg flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur-xl sm:flex-row"
          >
            <label className="flex-1">
              <span className="sr-only">Search events or venues</span>
              <input
                type="search"
                name="search"
                maxLength={100}
                placeholder="Search events or venues..."
                className="min-h-12 w-full rounded-xl bg-white px-4 text-sm text-espresso placeholder:text-muted focus:ring-2 focus:ring-brand-red focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-red px-6 text-sm font-bold whitespace-nowrap text-white transition hover:bg-vermilion focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none motion-safe:active:scale-95"
            >
              Find a show
              <Icon name="arrow_forward" className="text-[18px] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </button>
          </motion.form>

          <motion.div {...rise(0.58)} className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {highlights.map(({ icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon name={icon} className="text-[20px] text-secondary-light" />
                  {label}
                </li>
              ))}
            </ul>
            <Link to="/categories" className="font-semibold text-white underline underline-offset-4 hover:text-blush">
              Browse categories
            </Link>
          </motion.div>
        </div>

        <HeroTickets events={events} isLoading={isLoading} pointerX={pointerX} pointerY={pointerY} />
      </div>
    </section>
  )
}

export default HomeHero
