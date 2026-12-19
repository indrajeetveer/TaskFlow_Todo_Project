import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="text-caption font-semibold uppercase tracking-wide text-primary">
        404
      </p>
      <h1 className="mt-2 text-page-title font-semibold text-ink">
        Page not found
      </h1>
      <p className="mt-2 text-muted">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-lg bg-primary px-4 py-2 text-supporting font-medium text-white transition hover:opacity-90"
      >
        Back to dashboard
      </Link>
    </section>
  )
}
