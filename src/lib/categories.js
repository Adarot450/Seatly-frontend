export const categories = [
  { value: 'Cinema', icon: 'movie' },
  { value: 'Concerts', icon: 'music_note' },
  { value: 'Sports', icon: 'sports_soccer' },
  { value: 'Theatre', icon: 'theater_comedy' },
  { value: 'Conferences', icon: 'podium' },
  { value: 'Festivals', icon: 'festival' },
  { value: 'Workshops', icon: 'construction' },
  { value: 'Exhibitions', icon: 'museum' },
]

export function categoryPath(value) {
  return `/categories/${value.toLowerCase()}`
}

export function normalizeCategory(value) {
  if (!value) return ''
  const match = categories.find((category) => category.value.toLowerCase() === value.toLowerCase())
  return match?.value ?? ''
}
