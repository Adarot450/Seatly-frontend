import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { categories, categoryPath } from '../../lib/categories.js'
import { glideTo } from '../../lib/glideTo.js'
import Reveal from '../motion/Reveal.jsx'
import Icon from '../ui/Icon.jsx'

// Bento layout: one hero tile, one wide tile, the rest single.
const spans = ['col-span-2 row-span-2', '', '', 'col-span-2', '', '', '', '']

const HEADER_HEIGHT = 56

// Busiest categories take the big tiles; each shows a real photo from one of its events.
function CategoryMosaic({ events }) {
  const section = useRef(null)
  const { hash, key } = useLocation()
  // Weekend and trending sit above and grow when events arrive, so glide again once they have.
  const ready = events.length > 0

  // The navbar links here with #categories. The element's id differs on purpose, so the router
  // doesn't jump to it instantly and this can glide there instead.
  useEffect(() => {
    if (hash !== '#categories') return
    let stop
    // A short pause lets a freshly opened page settle before measuring.
    const timer = setTimeout(() => {
      stop = glideTo(section.current.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT)
    }, 250)
    return () => {
      clearTimeout(timer)
      stop?.()
    }
  }, [hash, key, ready])

  const tiles = categories
    .map((category) => {
      const own = events.filter((e) => e.category === category.value)
      return { ...category, count: own.length, image: own.find((e) => e.imageUrl)?.imageUrl }
    })
    .sort((a, b) => b.count - a.count)

  return (
    <section id="category-list" ref={section} aria-labelledby="categories-heading" className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:py-16">
      <Reveal>
        <h2 id="categories-heading" className="mb-8 text-4xl leading-none font-extrabold tracking-[-0.02em] lg:text-6xl">
          Browse by category
        </h2>
      </Reveal>
      <ul className="grid auto-rows-[8rem] grid-cols-2 gap-4 lg:auto-rows-[9.5rem] lg:grid-cols-4">
        {tiles.map(({ value, icon, count, image }, i) => (
          <Reveal as="li" key={value} delay={(i % 4) * 0.07} className={spans[i]}>
            <Link
              to={categoryPath(value)}
              className="theme-fixed group relative flex size-full flex-col justify-end overflow-hidden rounded-2xl bg-night p-4 text-white focus-visible:ring-4 focus-visible:ring-vermilion/50 focus-visible:outline-none lg:p-6"
            >
              {image && (
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover opacity-70 motion-safe:transition motion-safe:duration-500 motion-safe:group-hover:scale-110 motion-safe:group-hover:opacity-90"
                />
              )}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/35 to-transparent" />
              <Icon name={icon} className="relative mb-1 text-[28px]" />
              <span className="relative font-headline text-2xl leading-7 font-extrabold lg:text-3xl lg:leading-8">{value}</span>
              <span className="relative text-xs text-white/75">
                {count === 0 ? 'Nothing scheduled yet' : `${count} upcoming ${count === 1 ? 'event' : 'events'}`}
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

export default CategoryMosaic
