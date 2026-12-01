import { categories } from '../../lib/categories.js'
import Icon from '../ui/Icon.jsx'

function CategoryGrid({ activeCategory, onSelect }) {
  return (
    <section id="categories" aria-labelledby="categories-heading" className="scroll-mt-[72px] border-y border-outline-variant bg-surface-container-low py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <h2 id="categories-heading" className="mb-6 text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
          Browse by Category
        </h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map(({ value, icon }) => {
            const isActive = value === activeCategory
            return (
              <li key={value}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelect(isActive ? '' : value)}
                  className={`flex w-full flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors duration-[120ms] ease-out focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${
                    isActive
                      ? 'border-vermilion bg-vermilion text-white'
                      : 'border-outline-variant bg-white text-espresso hover:border-vermilion'
                  }`}
                >
                  <Icon name={icon} className={`text-[24px] ${isActive ? 'text-white' : 'text-vermilion'}`} />
                  <span className="text-xs leading-4 font-semibold tracking-[0.02em]">{value}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default CategoryGrid
