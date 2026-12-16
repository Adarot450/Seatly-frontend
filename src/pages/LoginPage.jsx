import { Link, useLocation, useNavigate } from 'react-router'
import { AuthCard, FormError, SubmitButton } from '../components/auth/AuthCard.jsx'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import FormField from '../components/auth/FormField.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useToast } from '../hooks/useToast.js'
import { useZodForm } from '../hooks/useZodForm.js'
import { categories } from '../lib/categories.js'
import { applyServerErrors } from '../lib/forms.js'
import { loginSchema } from '../schemas/auth.js'

const stats = [
  { value: categories.length, label: 'Event Categories' },
  { value: '1', label: 'QR Ticket per Booking' },
  { value: 'EGP 0', label: 'Service Fees' },
]

function LoginPage() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/'

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useZodForm(loginSchema, { defaultValues: { email: '', password: '' } })

  const onSubmit = async (credentials) => {
    try {
      const user = await login(credentials)
      toast.success(`Welcome back, ${user.fullName}.`, { title: 'Signed in' })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const message = error.status === 401 ? 'Incorrect email or password.' : error.message
      toast.error(message, { title: "Couldn't sign in" })
      if (error.status === 401) {
        setError('root.server', { type: 'server', message })
      } else {
        applyServerErrors(setError, error, ['email', 'password'])
      }
    }
  }

  return (
    <AuthLayout
      headline={
        <>
          Your front-row pass
          <br className="hidden lg:block" /> to Egypt&apos;s live culture.
        </>
      }
      description="Access your reserved seats, open your digital QR tickets, and manage upcoming reservations across Cairo, Giza, Aswan, and El Gouna."
      highlights={
        <dl className="grid grid-cols-3 gap-4">
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs tracking-[0.01em] text-outline-variant">{label}</dt>
              <dd className="font-headline text-[22px] leading-7 font-semibold text-white tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      }
      eyebrow="Customer Sign In"
      title="Welcome back"
      subtitle="Sign in to manage your bookings and digital QR tickets."
    >
      <AuthCard footerText="New to Seatly?" footerLinkText="Create an account" footerLinkTo="/register" footerLinkState={location.state}>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormError message={errors.root?.server?.message} />
          <FormField
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            {...register('email')}
            required
          />
          <FormField
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
            required
          />
          <SubmitButton isSubmitting={isSubmitting} submittingText="Signing in…">
            Sign In to Seatly
          </SubmitButton>
        </form>
      </AuthCard>

      <div className="text-center">
        <Link
          to="/"
          className="tap inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.02em] text-muted hover:text-espresso"
        >
          <span aria-hidden="true">←</span>
          Continue browsing as Guest
        </Link>
      </div>
    </AuthLayout>
  )
}

export default LoginPage
