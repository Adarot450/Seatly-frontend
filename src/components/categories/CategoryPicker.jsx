import { Link } from 'react-router'
import { categories, categoryPath } from '../../lib/categories.js'
import Icon from '../ui/Icon.jsx'

// Large tiles shown when no category is picked yet.
export function CategoryTiles() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {categories.map(({ value, icon }) => (
        <li key={value}>
          <Link
            to={categoryPath(value)}
            className="group flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant bg-surface p-6 text-center text-espresso transition-colors duration-[120ms] ease-out hover:border-vermilion hover:bg-vermilion hover:text-on-accent focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
          >
            <Icon name={icon} className="text-[40px] text-vermilion transition-colors group-hover:text-on-accent lg:text-[56px]" />
            <span className="text-base font-semibold tracking-[0.01em] lg:text-lg">{value}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
