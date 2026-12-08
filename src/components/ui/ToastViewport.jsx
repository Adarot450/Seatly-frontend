import Icon from './Icon.jsx'

const STYLES = {
  success: { icon: 'check_circle', classes: 'border-nile-teal/30 bg-secondary-container text-on-secondary-container' },
  error: { icon: 'error', classes: 'border-error/30 bg-error-container text-on-error-container' },
  info: { icon: 'info', classes: 'border-outline-variant bg-surface text-espresso' },
}

function Toast({ toast, onDismiss }) {
  const style = STYLES[toast.type] ?? STYLES.info
  const isError = toast.type === 'error'

  return (
    <li
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${style.classes}`}
    >
      <Icon name={style.icon} className="mt-0.5 shrink-0 text-[20px]" />
      <div className="min-w-0 flex-1 text-sm leading-5">
        {toast.title && <p className="font-semibold">{toast.title}</p>}
        <p>{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
      >
        <Icon name="close" className="text-[18px]" />
      </button>
    </li>
  )
}

function ToastViewport({ toasts, onDismiss }) {
  return (
    <ol
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </ol>
  )
}

export default ToastViewport
