function formatDate(value) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${value}T12:00:00`),
  );
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{status}</span>;
}

export default function ApplicationList({ applications, loading, hasFilters, onSelect }) {
  if (loading) {
    return (
      <div className="loading-list" aria-live="polite" aria-label="Loading applications">
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
      </div>
    );
  }

  if (!applications.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">⌕</div>
        <h2>{hasFilters ? "No matching applications" : "Your pipeline is clear"}</h2>
        <p>{hasFilters ? "Try a different search or status filter." : "Add your first application to start tracking your search."}</p>
      </div>
    );
  }

  return (
    <div className="application-list">
      {applications.map((application) => (
        <article className="application-card" key={application.id}>
          <button className="application-card-main" type="button" onClick={() => onSelect(application)}>
            <div className="company-mark">{application.company.charAt(0).toUpperCase()}</div>
            <div className="application-summary">
              <div className="summary-title-row">
                <h2>{application.role}</h2>
                <StatusBadge status={application.status} />
              </div>
              <p className="company-name">{application.company}</p>
              <p className="application-date">Applied {formatDate(application.applied_date)}</p>
            </div>
            <span className="card-chevron" aria-hidden="true">→</span>
          </button>
          <button className="view-details-button" type="button" onClick={() => onSelect(application)}>
            View details
          </button>
        </article>
      ))}
    </div>
  );
}
