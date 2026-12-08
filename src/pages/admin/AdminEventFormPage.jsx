import { useNavigate, useParams } from 'react-router'
import { createEvent, updateEvent } from '../../api/admin.js'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import EventForm from '../../components/admin/EventForm.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import StatusPanel from '../../components/ui/StatusPanel.jsx'
import { useAdminEvent } from '../../hooks/useAdminEvent.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { toFormValues } from '../../schemas/event.js'

function FormSkeleton() {
  return (
    <div aria-hidden="true" className="grid animate-pulse gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-6">
        {[0, 1].map((section) => (
          <div key={section} className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6">
            <div className="h-5 w-40 rounded bg-surface-container" />
            <div className="h-11 w-full rounded-lg bg-surface-container-low" />
            <div className="h-11 w-full rounded-lg bg-surface-container-low" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-xl bg-surface-container" />
    </div>
  )
}

function AdminEventFormPage() {
  const { eventId } = useParams()
  const isEdit = eventId !== undefined
  const navigate = useNavigate()
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const { event, error, isLoading, reload } = useAdminEvent(eventId)

  const handleSubmit = async (body) => {
    try {
      const saved = isEdit ? await updateEvent(eventId, body, { token }) : await createEvent(body, { token })
      toast.success(`"${saved.title}" was ${isEdit ? 'updated' : 'created'}.`, { title: isEdit ? 'Event saved' : 'Event created' })
      navigate('/admin/events')
    } catch (err) {
      if (err.status === 401) expireSession(token)
      toast.error(err.message, { title: isEdit ? "Couldn't save event" : "Couldn't create event" })
      throw err
    }
  }

  let content
  if (isLoading) {
    content = <FormSkeleton />
  } else if (error?.status === 404) {
    content = (
      <StatusPanel icon="search_off" title="Event not found">
        <p className="text-sm text-muted">It may have been removed, or the link is wrong.</p>
        <Button to="/admin/events">Back to events</Button>
      </StatusPanel>
    )
  } else if (error) {
    content = (
      <StatusPanel icon="error" title="We couldn't load this event">
        <p className="max-w-md text-sm text-muted">{error.message}</p>
        <Button onClick={reload}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else {
    content = (
      <EventForm
        key={event?.eventId ?? 'new'}
        initialValues={toFormValues(event)}
        layoutLocked={Boolean(event?.hasBookings)}
        submitLabel={isEdit ? 'Save Changes' : 'Create Event'}
        pendingLabel={isEdit ? 'Saving…' : 'Creating…'}
        cancelTo="/admin/events"
        onSubmit={handleSubmit}
      />
    )
  }

  return (
    <>
      <AdminPageHeader
        title={isEdit ? 'Edit Event' : 'Create Event'}
        description={isEdit ? (event ? `Update the details of "${event.title}".` : 'Update the event details.') : 'Add a new event to the catalog.'}
        actions={
          <Button to="/admin/events">
            <Icon name="arrow_back" className="text-[18px]" />
            All events
          </Button>
        }
      />
      {content}
    </>
  )
}

export default AdminEventFormPage
