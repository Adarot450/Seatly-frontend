import { useId } from 'react'
import { categories } from '../../lib/categories.js'
import { formatPrice } from '../../lib/format.js'
import { fieldBase, labelText } from '../../lib/formStyles.js'
import { applyServerErrors } from '../../lib/forms.js'
import { useZodForm } from '../../hooks/useZodForm.js'
import { EVENT_FIELDS, eventSchema, toEventRequest } from '../../schemas/event.js'
import FormField from '../auth/FormField.jsx'
import EventImage from '../home/EventImage.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

const errorBorder = 'border-error focus:border-error focus:ring-error/20'

function describedBy(id, error, hint) {
  if (error) return `${id}-error`
  return hint ? `${id}-hint` : undefined
}

function FieldShell({ id, label, hint, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={labelText}>
        {label}
      </label>
      {children}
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

function TextAreaField({ label, hint, error, ...props }) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={`${fieldBase} resize-y px-3.5 py-2.5 ${error ? errorBorder : ''}`}
        {...props}
      />
    </FieldShell>
  )
}

function CategorySelect({ error, ...props }) {
  const id = useId()
  return (
    <FieldShell id={id} label="Category" error={error}>
      <span className="relative flex items-center">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error)}
          className={`${fieldBase} cursor-pointer appearance-none pr-10 pl-3 ${error ? errorBorder : ''}`}
          {...props}
        >
          <option value="" disabled>
            Choose a category
          </option>
          {categories.map(({ value }) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <Icon name="expand_more" className="pointer-events-none absolute right-3 text-[20px] text-muted" />
      </span>
    </FieldShell>
  )
}

function Section({ title, description, children }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  )
}

// onSubmit(body) sends the request and throws an ApiError on failure; the form maps field errors.
// A locked layout uses readOnly, not disabled: react-hook-form drops disabled fields from the submitted values.
function EventForm({ initialValues, layoutLocked = false, submitLabel, pendingLabel, cancelTo, onSubmit }) {
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useZodForm(eventSchema, { defaultValues: initialValues })

  const [imageUrl, title, price, rows, seatsPerRow] = watch(['imageUrl', 'title', 'ticketPrice', 'totalRows', 'seatsPerRow'])
  const totalSeats = Number(rows) * Number(seatsPerRow)
  const hasTotal = Number.isInteger(totalSeats) && totalSeats > 0
  const trimmedUrl = imageUrl?.trim() ?? ''
  const previewUrl = /^https?:\/\/\S+$/i.test(trimmedUrl) ? trimmedUrl : ''

  const submit = async (values) => {
    try {
      await onSubmit(toEventRequest(values))
    } catch (error) {
      if (error.status === 401) return
      applyServerErrors(setError, error, EVENT_FIELDS)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-6">
        <Section title="Event details">
          <FormField label="Title" error={errors.title?.message} maxLength={150} {...register('title')} />
          <TextAreaField
            label="Description"
            hint="Up to 1000 characters."
            error={errors.description?.message}
            maxLength={1000}
            {...register('description')}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CategorySelect error={errors.category?.message} {...register('category')} />
            <FormField label="Date and time (Cairo)" type="datetime-local" error={errors.eventDate?.message} {...register('eventDate')} />
          </div>
          <FormField label="Venue" error={errors.location?.message} maxLength={150} {...register('location')} />
        </Section>

        <Section title="Tickets and seating" description="Every seat is sold at the same price. Rows are labelled A to Z.">
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              label="Ticket price (EGP)"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              error={errors.ticketPrice?.message}
              {...register('ticketPrice')}
            />
            <FormField
              label="Rows"
              type="number"
              inputMode="numeric"
              min="1"
              max="26"
              readOnly={layoutLocked}
              aria-readonly={layoutLocked}
              error={errors.totalRows?.message}
              {...register('totalRows')}
            />
            <FormField
              label="Seats per row"
              type="number"
              inputMode="numeric"
              min="1"
              max="100"
              readOnly={layoutLocked}
              aria-readonly={layoutLocked}
              error={errors.seatsPerRow?.message}
              {...register('seatsPerRow')}
            />
          </div>
          {layoutLocked ? (
            <p className="flex items-start gap-2 rounded-lg bg-warning-container px-4 py-3 text-sm text-on-warning-container">
              <Icon name="info" className="mt-0.5 text-[18px]" />
              This event already has bookings, so its seat layout ({rows} rows × {seatsPerRow} seats) can't be changed. You can
              still edit everything else.
            </p>
          ) : (
            <p className="text-sm text-muted tabular-nums">
              {hasTotal ? `${totalSeats} seats in total` : 'Total seats appear here once rows and seats per row are set.'}
            </p>
          )}
        </Section>

        <Section title="Artwork" description="Optional. Paste a link to an image hosted online.">
          <FormField
            label="Image link"
            type="url"
            placeholder="https://..."
            hint="A full http:// or https:// link. Leave empty to use the placeholder."
            error={errors.imageUrl?.message}
            {...register('imageUrl')}
          />
        </Section>

        {errors.root?.server && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
            <Icon name="error" className="mt-0.5 text-[18px]" />
            {errors.root.server.message}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button to={cancelTo}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={isSubmitting} className="sm:px-8">
            {isSubmitting ? pendingLabel : submitLabel}
          </Button>
        </div>
      </div>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-8 lg:self-start">
        <span className={labelText}>Preview</span>
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface">
          <EventImage key={previewUrl} src={previewUrl} alt={title || 'New event'} className="aspect-[4/3] w-full" />
          <div className="flex flex-col gap-1 p-4">
            <p className="truncate font-semibold">{title || 'Event title'}</p>
            <p className="text-sm text-muted tabular-nums">
              {Number(price) > 0 ? formatPrice(Number(price)) : 'EGP —'}
              {hasTotal && ` · ${totalSeats} seats`}
            </p>
          </div>
        </div>
      </aside>
    </form>
  )
}

export default EventForm
