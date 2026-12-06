import { z } from 'zod'
import { categories } from '../lib/categories.js'
import { cairoInputToIso, toCairoInputValue } from '../lib/eventDates.js'

const CATEGORY_VALUES = categories.map((category) => category.value)

// Number inputs arrive as strings; require a value first so an empty box gets a clear message.
function numberField(emptyMessage, schema) {
  return z.string().trim().min(1, emptyMessage).pipe(z.coerce.number({ error: 'Enter a number.' }).pipe(schema))
}

function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// Mirrors the backend rules in EventCreateDto / EventUpdateDto and AdminEventService.
export const eventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title.')
    .min(3, 'Title must be 3 to 150 characters.')
    .max(150, 'Title must be 3 to 150 characters.'),
  description: z.string().trim().min(1, 'Enter a description.').max(1000, 'Description cannot exceed 1000 characters.'),
  location: z.string().trim().min(1, 'Enter a venue.').max(150, 'Venue cannot exceed 150 characters.'),
  imageUrl: z
    .string()
    .trim()
    .max(2048, 'Image link cannot exceed 2048 characters.')
    .refine((value) => value === '' || isHttpUrl(value), 'Use a full link starting with http:// or https://.'),
  category: z.string().refine((value) => CATEGORY_VALUES.includes(value), 'Choose a category.'),
  eventDate: z
    .string()
    .min(1, 'Choose the date and time.')
    .refine((value) => cairoInputToIso(value) !== null, 'Choose a valid date and time.')
    .refine((value) => new Date(cairoInputToIso(value)) > new Date(), 'The event must be in the future.'),
  ticketPrice: numberField(
    'Enter a ticket price.',
    z
      .number()
      .gt(0, 'Ticket price must be more than 0.')
      .max(99_999_999.99, 'Ticket price is too high.')
      .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-6, 'Use at most 2 decimal places.'),
  ),
  totalRows: numberField(
    'Enter the number of rows.',
    z.number().int('Use a whole number.').min(1, 'Rows must be 1 to 26.').max(26, 'Rows must be 1 to 26.'),
  ),
  seatsPerRow: numberField(
    'Enter seats per row.',
    z.number().int('Use a whole number.').min(1, 'Seats per row must be 1 to 100.').max(100, 'Seats per row must be 1 to 100.'),
  ),
})

export const EVENT_FIELDS = Object.keys(eventSchema.shape)

export const emptyEventValues = {
  title: '',
  description: '',
  location: '',
  imageUrl: '',
  category: '',
  eventDate: '',
  ticketPrice: '',
  totalRows: '',
  seatsPerRow: '',
}

// AdminEventDto (or nothing, when creating) -> form default values.
export function toFormValues(event) {
  if (!event) return emptyEventValues
  return {
    title: event.title,
    description: event.description,
    location: event.location,
    imageUrl: event.imageUrl ?? '',
    category: event.category,
    eventDate: toCairoInputValue(event.eventDate),
    ticketPrice: String(event.ticketPrice),
    totalRows: String(event.totalRows),
    seatsPerRow: String(event.seatsPerRow),
  }
}

// Parsed form values -> request body for POST/PUT /api/admin/events.
export function toEventRequest(values) {
  return {
    title: values.title,
    description: values.description,
    location: values.location,
    imageUrl: values.imageUrl || null,
    category: values.category,
    eventDate: cairoInputToIso(values.eventDate),
    ticketPrice: values.ticketPrice,
    totalRows: values.totalRows,
    seatsPerRow: values.seatsPerRow,
  }
}
