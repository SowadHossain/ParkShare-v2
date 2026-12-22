import EmptyState from './EmptyState.jsx'

// `what` completes "Couldn't load …". `status` comes from useApi.
export default function LoadError({ status, what, onRetry }) {
  if (status === 404 || status === 403) {
    return <EmptyState icon="?" title="We couldn’t find that" message="It may have been removed, or it belongs to another account." />
  }
  return (
    <EmptyState icon="!" title={`Couldn’t load ${what}`} message="Check your connection and try again."
      action="Try again" onAction={onRetry} />
  )
}
