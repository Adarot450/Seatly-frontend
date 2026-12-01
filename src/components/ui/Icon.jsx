function Icon({ name, className = '' }) {
  return (
    <span
      className={`inline-block size-[1em] overflow-hidden align-middle font-['Material_Symbols_Outlined'] leading-none font-normal tracking-normal whitespace-nowrap normal-case not-italic [direction:ltr] ${className}`}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}

export default Icon
