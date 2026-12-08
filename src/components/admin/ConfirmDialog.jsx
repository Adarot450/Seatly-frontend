import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

// A destructive-action confirmation. Render it only while open, so each open starts fresh.
// onConfirm resolves to true when the action worked; on false the dialog stays open for another try.
function ConfirmDialog({ title, description, cancelLabel, confirmLabel, pendingLabel, onClose, onConfirm, children }) {
  const dialogRef = useRef(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const handleConfirm = async () => {
    setIsSubmitting(true)
    const succeeded = await onConfirm()
    if (!succeeded) setIsSubmitting(false)
  }

  const handleCancelEvent = (event) => {
    event.preventDefault()
    if (!isSubmitting) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      onCancel={handleCancelEvent}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-outline-variant bg-surface p-0 text-espresso shadow-2xl backdrop:bg-night/60"
    >
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-error-container text-on-error-container">
            <Icon name="warning" className="text-[24px]" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="confirm-title" className="text-2xl leading-[30px] font-bold">
              {title}
            </h2>
            <p id="confirm-description" className="text-sm leading-5 text-muted">
              {description}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-4">{children}</div>

        <div className="flex flex-col gap-3 border-t border-outline-variant pt-4 sm:flex-row">
          <Button onClick={onClose} disabled={isSubmitting} className="flex-1" autoFocus>
            {cancelLabel}
          </Button>
          <Button variant="danger-solid" onClick={handleConfirm} disabled={isSubmitting} className="flex-1">
            {isSubmitting ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
