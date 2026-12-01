import Icon from '../ui/Icon.jsx'

function EventImage({ src, alt, className = '' }) {
  if (src) {
    return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />
  }

  return (
    <div
      role="img"
      aria-label={`${alt} (no artwork yet)`}
      className={`flex items-center justify-center bg-gradient-to-br from-surface-container to-blush text-vermilion/60 ${className}`}
    >
      <Icon name="confirmation_number" className="text-[40px]" />
    </div>
  )
}

export default EventImage
