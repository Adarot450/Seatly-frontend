import { useParams } from 'react-router'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'

function AdminEventFormPage() {
  const { eventId } = useParams()
  const isEdit = eventId !== undefined

  return (
    <AdminPageHeader
      title={isEdit ? 'Edit Event' : 'Create Event'}
      description={isEdit ? `Update the details of event #${eventId}.` : 'Add a new event to the catalog.'}
    />
  )
}

export default AdminEventFormPage
