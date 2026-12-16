import { Link, useLocation, useNavigate } from 'react-router'
import { AuthCard, FormError, SubmitButton } from '../components/auth/AuthCard.jsx'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import FormField from '../components/auth/FormField.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useToast } from '../hooks/useToast.js'
import { useZodForm } from '../hooks/useZodForm.js'
import { applyServerErrors } from '../lib/forms.js'
import { registerSchema } from '../schemas/auth.js'

const perks = [
  'Individual QR ticket for every reserved seat',
  'Instant reservation confirmation in EGP',
  'Self-service cancellation anytime before doors open',
]

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="size-[18px] shrink-0 text-[#9fd0cd]" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3a1 1 0 0 0-1.4-1.4L9 10.58 7.7 9.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

function RegisterPage() {
  const { register: createAccount } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/'

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useZodForm(registerSchema, {
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async ({ fullName, email, password }) => {
    try {
      const user = await createAccount({ fullName, email, password })
      toast.success(`Welcome to Seatly, ${user.fullName}.`, { title: 'Account created' })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.error(error.message, { title: "Couldn't create account" })
      if (error.status === 409) {
        setError('email', { type: 'server', message: error.message }, { shouldFocus: true })
      } else {
        applyServerErrors(setError, error, ['fullName', 'email', 'password'])
      }
    }
  }

  return (
    <AuthLayout
      headline="Book seats directly with zero hidden fees."
      description="Join thousands of attendees across Egypt. Select your exact cinema seat, arena zone, or conference pass and receive individual QR codes immediately."
      highlights={
        <ul className="flex flex-col gap-2 text-sm">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2">
              <CheckIcon />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      }
      eyebrow="New Account"
      title="Create an account"
      subtitle="Create your Seatly account to reserve seats across Egypt."
    >
      <AuthCard footerText="Already have an account?" footerLinkText="Sign in" footerLinkTo="/login" footerLinkState={location.state}>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormError message={errors.root?.server?.message} />
          <FormField
            label="Full name"
            autoComplete="name"
            placeholder="Mona Hassan"
            hint="Displayed on your digital admission tickets"
            maxLength={100}
            error={errors.fullName?.message}
            {...register('fullName')}
            required
          />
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
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            maxLength={100}
            error={errors.password?.message}
            {...register('password')}
            required
          />
          <FormField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            maxLength={100}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
            required
          />
          <SubmitButton isSubmitting={isSubmitting} submittingText="Creating account…">
            Create Seatly Account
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

export default RegisterPage
