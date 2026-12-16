import Icon from '../ui/Icon.jsx'

const SIBLINGS = 1

function getPageItems(current, total) {
  const pages = new Set([1, total])
  for (let page = current - SIBLINGS; page <= current + SIBLINGS; page += 1) {
    if (page >= 1 && page <= total) pages.add(page)
  }

  const sorted = [...pages].sort((a, b) => a - b)
  return sorted.flatMap((page, index) => (index > 0 && page - sorted[index - 1] > 1 ? [`gap-${page}`, page] : [page]))
}

const stepButton =
  'inline-flex min-h-10 pointer-coarse:min-h-11 items-center gap-1 rounded-lg border border-outline-variant bg-surface px-4 text-xs leading-4 font-semibold tracking-[0.02em] text-espresso transition-colors duration-[120ms] ease-out hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:text-muted'

function Pagination({ currentPage, totalPages, disabled, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4 border-t border-outline-variant pt-4">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={disabled || currentPage <= 1}
        className={stepButton}
      >
        <Icon name="chevron_left" className="text-[18px]" />
        Previous
      </button>

      <ul className="hidden items-center gap-1 font-mono text-xs font-medium tabular-nums sm:flex">
        {getPageItems(currentPage, totalPages).map((item) =>
          typeof item === 'string' ? (
            <li key={item} aria-hidden="true" className="w-6 text-center text-muted">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onPageChange(item)}
                disabled={disabled}
                aria-current={item === currentPage ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={`size-10 rounded-lg transition-colors duration-[120ms] ease-out focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${
                  item === currentPage
                    ? 'bg-vermilion text-on-accent'
                    : 'border border-outline-variant bg-surface text-espresso hover:bg-surface-container-low'
                }`}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ul>
      <p className="font-mono text-xs text-muted tabular-nums sm:hidden">
        Page {currentPage} of {totalPages}
      </p>

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={disabled || currentPage >= totalPages}
        className={stepButton}
      >
        Next
        <Icon name="chevron_right" className="text-[18px]" />
      </button>
    </nav>
  )
}

export default Pagination
