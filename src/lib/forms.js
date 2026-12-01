export function applyServerErrors(setError, error, fieldNames) {
  const fieldErrors = Object.entries(error.fieldErrors ?? {}).filter(([name]) => fieldNames.includes(name))

  fieldErrors.forEach(([name, message], index) => {
    setError(name, { type: 'server', message }, { shouldFocus: index === 0 })
  })

  if (fieldErrors.length === 0) setError('root.server', { type: 'server', message: error.message })
}
