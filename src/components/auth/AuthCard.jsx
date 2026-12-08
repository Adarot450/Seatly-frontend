import { Link } from 'react-router'

export function AuthCard({ children, footerText, footerLinkText, footerLinkTo, footerLinkState }) {
  return (
    <section className="flex flex-col gap-6 rounded-xl border border-outline-variant bg-surface p-8">
      {children}
      <div className="border-t border-outline-variant pt-4 text-center">
        <p className="text-sm text-muted">
          {footerText}
          <Link to={footerLinkTo} state={footerLinkState} className="ml-1 font-semibold tracking-[0.01em] text-vermilion hover:underline">
            {footerLinkText}
          </Link>
        </p>
      </div>
    </section>
  )
}

export function FormError({ message }) {
  if (!message) return null
  return (
    <div role="alert" className="rounded-lg bg-error-container px-3.5 py-2.5 text-sm text-on-error-container">
      {message}
    </div>
  )
}

export function SubmitButton({ isSubmitting, children, submittingText }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="mt-2 min-h-12 w-full rounded-lg bg-vermilion text-sm font-semibold tracking-[0.01em] text-on-accent transition-colors duration-[120ms] ease-out hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isSubmitting ? submittingText : children}
    </button>
  )
}
