const sizes = {
  sm: 'size-8 text-xs',
  lg: 'size-24 text-3xl',
}

function initialsOf(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return `${first}${last}`.toUpperCase()
}

function Avatar({ name, size = 'sm', className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-surface-container font-headline font-bold text-vermilion ${sizes[size]} ${className}`}
    >
      {initialsOf(name)}
    </span>
  )
}

export default Avatar
