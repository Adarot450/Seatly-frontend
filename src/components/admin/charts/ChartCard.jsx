import Button from '../../ui/Button.jsx'
import Icon from '../../ui/Icon.jsx'

// Screen readers get the numbers as a table; the drawn chart is a visual copy of it.
function DataTable({ caption, columns, rows }) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, index) => (index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ChartCard({ id, title, description, actions, isLoading, error, onRetry, empty, table, className = '', children }) {
  let body
  if (isLoading) {
    body = <div aria-hidden="true" className="h-64 skeleton rounded-lg bg-surface-container-low" />
  } else if (error) {
    body = (
      <div role="alert" className="flex flex-col items-start gap-3 rounded-lg bg-error-container p-4 text-sm text-on-error-container">
        <p>{error.message}</p>
        <Button size="sm" onClick={onRetry}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </div>
    )
  } else if (empty) {
    body = (
      <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline-variant p-6 text-center text-sm text-muted">
        {empty}
      </div>
    )
  } else {
    body = (
      <>
        <div aria-hidden="true">{children}</div>
        {table && (
          // Tables ignore the 1px width of sr-only, so a wrapper has to do the hiding.
          <div className="sr-only">
            <DataTable {...table} />
          </div>
        )}
      </>
    )
  }

  return (
    <section aria-labelledby={id} aria-busy={isLoading} className={`flex min-w-0 flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-5 sm:p-6 ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={id} className="text-xl leading-7 font-bold">
            {title}
          </h2>
          {description && <p className="text-sm text-muted">{description}</p>}
        </div>
        {actions}
      </header>
      {body}
    </section>
  )
}

export default ChartCard
