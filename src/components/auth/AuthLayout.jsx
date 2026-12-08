import { Link } from 'react-router'
import concertPhoto from '../../assets/concert-shkoon-cairo.jpg'
import seatlyLogoLight from '../../assets/seatly-logo-light.png'

function AuthLayout({ headline, description, highlights, eyebrow, title, subtitle, children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <aside className="theme-fixed relative isolate flex min-h-80 flex-col justify-between overflow-hidden bg-night p-8 text-blush lg:min-h-screen lg:p-12">
        <img
          src={concertPhoto}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover object-[50%_60%]"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-t from-night/95 via-night/75 to-night/50"
          aria-hidden="true"
        />

        <Link to="/" aria-label="Seatly home" className="self-start">
          <img src={seatlyLogoLight} alt="Seatly" className="h-9 w-auto" />
        </Link>

        <div className="my-8 flex max-w-lg flex-col gap-6">
          <h2 className="text-[28px] leading-[34px] font-bold tracking-[-0.015em] text-balance text-white lg:text-[44px] lg:leading-[50px] lg:tracking-[-0.02em]">
            {headline}
          </h2>
          <p className="text-base text-pretty">{description}</p>
          {highlights && <div className="border-t border-muted pt-4">{highlights}</div>}
        </div>

        <span aria-hidden="true" />
      </aside>

      <main className="flex flex-col items-center justify-center bg-alabaster p-6 lg:p-12">
        <div className="flex w-full max-w-md flex-col gap-8">
          <header className="flex flex-col gap-1">
            <span className="text-xs font-semibold tracking-[0.02em] text-vermilion uppercase">{eyebrow}</span>
            <h1 className="text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]">
              {title}
            </h1>
            <p className="text-sm text-muted">{subtitle}</p>
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
