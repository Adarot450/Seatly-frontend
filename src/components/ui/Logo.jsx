import logoForLight from '../../assets/seatly-logo-dark.png'
import logoForDark from '../../assets/seatly-logo-light.png'

// Dark lettering on the light theme, light lettering on the dark theme.
function Logo({ className = '' }) {
  return (
    <>
      <img src={logoForLight} alt="Seatly" className={`w-auto dark:hidden ${className}`} />
      <img src={logoForDark} alt="Seatly" className={`hidden w-auto dark:block ${className}`} />
    </>
  )
}

export default Logo
