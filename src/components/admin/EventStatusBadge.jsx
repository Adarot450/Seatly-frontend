function EventStatusBadge({ isActive }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        isActive ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container text-muted'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}

export default EventStatusBadge
