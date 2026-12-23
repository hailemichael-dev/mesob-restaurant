/**
 * SANITIZED SHOWCASE EXAMPLE — Adapted from frontend/src/components/ui/DataState.jsx
 *
 * Demonstrates MESOB's strict UI data-state rule:
 * API failures never silently render an empty state (`[]`). Every view cleanly
 * separates loading skeletons, blocking errors (with correlation requestId and
 * Retry), and verified empty states.
 */

export function extractErrorDetails(error) {
  if (!error) {
    return { message: 'Unable to load data.', requestId: null };
  }
  if (typeof error === 'string') {
    return { message: error, requestId: null };
  }
  return {
    message: error.message || 'Unable to load data.',
    requestId: error.requestId || error.meta?.requestId || null,
  };
}

export function DataErrorCardExample({ error, title = 'Could not load data', onRetry, retryLabel = 'Try again' }) {
  const { message, requestId } = extractErrorDetails(error);

  return (
    <div role="alert" className="data-error-card">
      <h4>{title}</h4>
      <p>{message}</p>
      {requestId ? <p className="request-id">Ref: {requestId}</p> : null}
      {onRetry ? (
        <button type="button" onClick={onRetry}>
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

export function DataStateExample({ isLoading, isError, error, isEmpty, onRetry, skeleton, emptyState, children }) {
  if (isLoading) return skeleton;
  if (isError) return <DataErrorCardExample error={error} onRetry={onRetry} />;
  if (isEmpty) return emptyState;
  return children;
}
