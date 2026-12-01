import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

export function useZodForm(schema, options) {
  return useForm({ resolver: zodResolver(schema), ...options })
}
