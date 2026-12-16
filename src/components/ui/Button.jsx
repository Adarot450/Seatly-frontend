import { Link } from 'react-router'

const base =
  'inline-flex items-center justify-center gap-1 rounded-lg px-4 text-sm font-semibold tracking-[0.01em] whitespace-nowrap transition-colors duration-[120ms] ease-out focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70'

const variants = {
  primary: 'bg-vermilion text-on-accent hover:bg-brand-red focus-visible:ring-offset-2',
  secondary: 'border border-outline-variant bg-surface text-espresso hover:bg-surface-container-low',
  danger: 'border border-outline-variant bg-surface text-error hover:bg-error-container',
  'danger-solid': 'bg-error text-on-accent hover:bg-on-error-container focus-visible:ring-offset-2',
}

const sizes = {
  sm: 'min-h-10 pointer-coarse:min-h-11',
  md: 'min-h-11',
}

function Button({ to, variant = 'secondary', size = 'md', type = 'button', className = '', ...props }) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`

  if (to) return <Link to={to} className={classes} {...props} />
  return <button type={type} className={classes} {...props} />
}

export default Button
