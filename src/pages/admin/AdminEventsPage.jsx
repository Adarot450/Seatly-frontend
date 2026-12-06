import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'

function AdminEventsPage() {
  return (
    <AdminPageHeader
      title="Events"
      description="Search, edit, deactivate and reactivate events."
      actions={
        <Button variant="primary" to="/admin/events/new">
          <Icon name="add" className="text-[18px]" />
          Create Event
        </Button>
      }
    />
  )
}

export default AdminEventsPage
