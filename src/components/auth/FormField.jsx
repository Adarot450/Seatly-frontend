import { useId, useState } from 'react'

const inputClass =
  'w-full min-h-11 rounded-lg border bg-surface py-2.5 text-sm text-espresso placeholder:text-muted outline-none transition-colors focus:ring-2 read-only:cursor-not-allowed read-only:bg-surface-container-low read-only:text-muted'
const okClass = 'border-outline-variant focus:border-vermilion focus:ring-vermilion/20'
const errorClass = 'border-error focus:border-error focus:ring-error/20'

function EyeIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-5" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M3 3l18 18" />}
    </svg>
  )
}

function FormField({ label, hint, error, type = 'text', ...inputProps }) {
  const id = useId()
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold tracking-[0.02em]">
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${inputClass} ${error ? errorClass : okClass} ${isPassword ? 'pr-12 pl-3.5' : 'px-3.5'}`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            className="absolute right-1 flex size-9 pointer-coarse:size-11 items-center justify-center rounded-lg text-muted hover:text-espresso focus-visible:ring-2 focus-visible:ring-vermilion/30 focus-visible:outline-none"
          >
            <EyeIcon open={!revealed} />
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-xs text-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export default FormField
