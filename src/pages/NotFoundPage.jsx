import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <section className="p-8">
      <h1 className="text-4xl font-bold text-vermilion">Page not found</h1>
      <Link to="/" className="tap mt-4 inline-block text-aegean-blue underline">
        Back to home
      </Link>
    </section>
  )
}

export default NotFoundPage
