import { Fragment } from 'react'
import { Link } from 'react-router'
import Icon from '../ui/Icon.jsx'

const STEPS = ['Select Seats', 'Review', 'Confirmed']

function BookingSteps({ currentStep }) {
  return (
    <ol aria-label="Booking progress" className="flex items-center gap-2">
      {STEPS.map((label, index) => {
        const step = index + 1
        const isCurrent = step === currentStep
        const isDone = step < currentStep
        return (
          <Fragment key={label}>
            {index > 0 && <Icon name="chevron_right" className="text-[16px] text-muted" />}
            <li
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex items-center gap-2 text-xs leading-4 font-semibold tracking-[0.02em] ${
                isCurrent ? 'text-vermilion' : 'text-muted'
              }`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-full text-[11px] max-sm:text-xs ${
                  isCurrent || isDone ? 'bg-vermilion text-on-accent' : 'bg-surface-container text-muted'
                }`}
              >
                {isDone ? <Icon name="check" className="text-[14px]" /> : step}
              </span>
              <span className={isCurrent ? '' : 'hidden sm:inline'}>{label}</span>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}

function BookingHeader({ backTo, backLabel = 'Back', title, subtitle, currentStep }) {
  return (
    <div className="border-b border-outline-variant bg-surface">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-4 short:py-1.5">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            to={backTo}
            className="inline-flex min-h-10 pointer-coarse:min-h-11 shrink-0 items-center gap-1 rounded-lg border border-outline-variant bg-surface px-3 text-sm font-semibold text-espresso transition-colors duration-[120ms] hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            {backLabel}
          </Link>
          <div className="h-8 w-px shrink-0 bg-outline-variant" />
          <div className="min-w-0">
            <h1 className="line-clamp-2 font-sans text-base leading-6 font-semibold">{title}</h1>
            {subtitle && <p className="truncate text-xs leading-4 tracking-[0.01em] text-muted">{subtitle}</p>}
          </div>
        </div>
        <BookingSteps currentStep={currentStep} />
      </div>
    </div>
  )
}

export default BookingHeader
