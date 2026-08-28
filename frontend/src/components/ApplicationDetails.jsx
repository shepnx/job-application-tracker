function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(
    new Date(`${value}T12:00:00`),
  );
}

export default function ApplicationDetails({ application, deleting, onBack, onEdit, onDelete }) {
  function confirmDelete() {
    if (window.confirm(`Delete the ${application.role} application at ${application.company}?`)) {
      onDelete(application.id);
    }
  }

  return (
    <section className="details-page" aria-labelledby="details-title">
      <button className="back-link" type="button" onClick={onBack}>← Back to applications</button>
      <div className="details-hero">
        <div className="details-company-mark">{application.company.charAt(0).toUpperCase()}</div>
        <div>
          <p className="eyebrow">Application details</p>
          <h1 id="details-title">{application.role}</h1>
          <p className="details-company">{application.company}</p>
        </div>
        <span className={`status-badge status-${application.status}`}>{application.status}</span>
      </div>

      <div className="details-panel">
        <div className="details-grid">
          <div className="detail-item">
            <span>Applied date</span>
            <strong>{formatDate(application.applied_date)}</strong>
          </div>
          <div className="detail-item">
            <span>Salary range</span>
            <strong>{application.salary || "Not specified"}</strong>
          </div>
        </div>
        <div className="notes-block">
          <span>Notes</span>
          <p>{application.notes || "No notes added yet."}</p>
        </div>
      </div>

      <div className="details-actions">
        <button className="button secondary" type="button" onClick={onEdit}>Edit application</button>
        <button className="button danger" type="button" onClick={confirmDelete} disabled={deleting}>
          {deleting ? "Deleting..." : "Delete application"}
        </button>
      </div>
    </section>
  );
}
