import { useCallback, useEffect, useState } from "react";

import {
  createApplication,
  deleteApplication,
  getApplications,
  getStats,
  updateApplication,
} from "./api";
import ApplicationDetails from "./components/ApplicationDetails";
import ApplicationForm from "./components/ApplicationForm";
import Dashboard from "./components/Dashboard";

const EMPTY_STATS = { total: 0, applied: 0, interview: 0, rejected: 0, offer: 0 };

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("dashboard");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [editingApplication, setEditingApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [applicationData, statsData] = await Promise.all([
        getApplications({ status: statusFilter, search }),
        getStats(),
      ]);
      setApplications(applicationData);
      setStats(statsData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(loadData, 250);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  function openAddForm() {
    setEditingApplication(null);
    setError("");
    setNotice("");
    setView("form");
  }

  function openEditForm(application) {
    setEditingApplication(application);
    setError("");
    setNotice("");
    setView("form");
  }

  async function handleSave(formData) {
    setSaving(true);
    setError("");
    try {
      if (editingApplication) {
        await updateApplication(editingApplication.id, formData);
        setNotice("Application updated successfully.");
      } else {
        await createApplication(formData);
        setNotice("Application added successfully.");
      }
      await loadData();
      setView("dashboard");
      setEditingApplication(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(applicationId) {
    setDeleting(true);
    setError("");
    try {
      await deleteApplication(applicationId);
      await loadData();
      setSelectedApplication(null);
      setNotice("Application deleted.");
      setView("dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeleting(false);
    }
  }

  function showDetails(application) {
    setSelectedApplication(application);
    setNotice("");
    setError("");
    setView("details");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setView("dashboard")}>
          <span className="brand-mark">JT</span>
          <span>Job Tracker</span>
        </button>
        <div className="topbar-meta"><span className="online-dot" /> Local workspace</div>
      </header>

      <main className="page-container">
        {notice && <div className="notice" role="status">✓ {notice}</div>}
        {error && <div className="global-error" role="alert"><strong>Something went wrong.</strong> {error}</div>}

        {view === "form" && (
          <ApplicationForm
            application={editingApplication}
            saving={saving}
            onSave={handleSave}
            onCancel={() => setView("dashboard")}
          />
        )}
        {view === "details" && selectedApplication && (
          <ApplicationDetails
            application={selectedApplication}
            deleting={deleting}
            onBack={() => setView("dashboard")}
            onEdit={() => openEditForm(selectedApplication)}
            onDelete={handleDelete}
          />
        )}
        {view === "dashboard" && (
          <Dashboard
            applications={applications}
            stats={stats}
            loading={loading}
            search={search}
            statusFilter={statusFilter}
            onSearchChange={setSearch}
            onStatusChange={setStatusFilter}
            onClearFilters={() => { setSearch(""); setStatusFilter(""); }}
            onAdd={openAddForm}
            onSelect={showDetails}
          />
        )}
      </main>
    </div>
  );
}
