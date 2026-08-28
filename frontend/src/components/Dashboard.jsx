import ApplicationList from "./ApplicationList";

const STAT_CARDS = [
  { key: "total", label: "Total applications", icon: "◌", tone: "blue" },
  { key: "applied", label: "Applied", icon: "↗", tone: "purple" },
  { key: "interview", label: "Interview", icon: "✦", tone: "amber" },
  { key: "offer", label: "Offers", icon: "✓", tone: "green" },
  { key: "rejected", label: "Rejected", icon: "—", tone: "red" },
];

export default function Dashboard({
  applications,
  stats,
  loading,
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onClearFilters,
  onAdd,
  onSelect,
}) {
  const hasFilters = Boolean(search.trim() || statusFilter);

  return (
    <section aria-labelledby="dashboard-title">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your job search, organized</p>
          <h1 id="dashboard-title">Application dashboard</h1>
          <p className="page-subtitle">A clear view of every opportunity and where it stands.</p>
        </div>
        <button className="button primary add-button" type="button" onClick={onAdd}>+ Add application</button>
      </div>

      <div className="stats-grid">
        {STAT_CARDS.map((card) => (
          <div className={`stat-card stat-${card.tone}`} key={card.key}>
            <div className="stat-card-top"><span>{card.label}</span><span className="stat-icon">{card.icon}</span></div>
            <strong>{stats[card.key] ?? 0}</strong>
          </div>
        ))}
      </div>

      <div className="section-heading">
        <div>
          <h2>All applications</h2>
          <p>{applications.length} {applications.length === 1 ? "result" : "results"} shown</p>
        </div>
      </div>

      <div className="filter-bar">
        <label className="search-field">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <span className="sr-only">Search applications</span>
          <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search company or role..." />
        </label>
        <label className="filter-field">
          <span className="sr-only">Filter by status</span>
          <select value={statusFilter} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="">All statuses</option>
            <option value="applied">Applied</option>
            <option value="interview">Interview</option>
            <option value="rejected">Rejected</option>
            <option value="offer">Offer</option>
          </select>
        </label>
        {hasFilters && <button className="clear-filter" type="button" onClick={onClearFilters}>Clear filters</button>}
      </div>

      <ApplicationList applications={applications} loading={loading} hasFilters={hasFilters} onSelect={onSelect} />
    </section>
  );
}
