import { Link } from 'react-router'
import { categories, categoryPath } from '../../lib/categories.js'
import Icon from '../ui/Icon.jsx'

function CategoryGrid({ activeCategory = '', title = 'Browse by Category' }) {
  return (
    <section aria-labelledby="categories-heading" className="border-y border-outline-variant bg-surface-container-low py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h2 id="categories-heading" className="mb-6 text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
          {title}
        </h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map(({ value, icon }) => {
            const isActive = value === activeCategory
            return (
              <li key={value}>
                <Link
                  to={categoryPath(value)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors duration-[120ms] ease-out focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${
                    isActive
                      ? 'border-vermilion bg-vermilion text-on-accent'
                      : 'border-outline-variant bg-surface text-espresso hover:border-vermilion'
                  }`}
                >
                  <Icon name={icon} className={`text-[24px] ${isActive ? 'text-on-accent' : 'text-vermilion'}`} />
                  <span className="text-xs leading-4 font-semibold tracking-[0.02em]">{value}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default CategoryGrid
