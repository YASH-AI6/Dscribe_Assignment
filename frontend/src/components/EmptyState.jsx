export default function EmptyState({
  loading,
  error,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onAddClick,
}) {
  if (loading) {
    return (
      <div className="state-card" role="status" aria-live="polite">
        <div className="skeleton-stack" aria-hidden="true">
          <div className="skeleton-line skeleton-long" />
          <div className="skeleton-line skeleton-medium" />
          <div className="skeleton-line skeleton-short" />
        </div>
        <p className="state-text">Loading patients...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card" role="alert">
        <h2 className="state-title">Server error</h2>
        <p className="state-text">
          Could not load patients. Check your connection and try again.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (hasActiveFilters) {
    return (
      <div className="state-card">
        <h2 className="state-title">No matches</h2>
        <p className="state-text">No patients match your search or filters.</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClearFilters}
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="state-card">
      <h2 className="state-title">No patients yet</h2>
      <p className="state-text">Add the first patient to get started.</p>
      <button type="button" className="btn btn-primary" onClick={onAddClick}>
        + Add patient
      </button>
    </div>
  );
}
