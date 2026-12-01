import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .pipe(z.email('Enter a valid email address.'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
})

const PASSWORD_FIELDS = ['password', 'confirmPassword']

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Enter your full name.')
      .min(2, 'Full name must be 2 to 100 characters.')
      .max(100, 'Full name must be 2 to 100 characters.'),
    email,
    password: z
      .string()
      .min(1, 'Create a password.')
      .min(8, 'Password must be 8 to 100 characters.')
      .max(100, 'Password must be 8 to 100 characters.'),
    confirmPassword: z.string().min(1, 'Re-enter your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
    when: ({ issues }) => !issues.some((issue) => PASSWORD_FIELDS.includes(issue.path[0])),
  })
