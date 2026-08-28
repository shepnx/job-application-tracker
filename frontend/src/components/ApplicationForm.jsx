import { useEffect, useState } from "react";

const EMPTY_APPLICATION = {
  company: "",
  role: "",
  status: "applied",
  applied_date: new Date().toISOString().slice(0, 10),
  salary: "",
  notes: "",
};

function getFormValue(application) {
  if (!application) return { ...EMPTY_APPLICATION };
  return {
    company: application.company || "",
    role: application.role || "",
    status: application.status || "applied",
    applied_date: application.applied_date || "",
    salary: application.salary || "",
    notes: application.notes || "",
  };
}

export default function ApplicationForm({ application, saving, onSave, onCancel }) {
  const [form, setForm] = useState(() => getFormValue(application));
  const [validationError, setValidationError] = useState("");
  const isEditing = Boolean(application);

  useEffect(() => {
    setForm(getFormValue(application));
    setValidationError("");
  }, [application]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const cleaned = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      salary: form.salary.trim(),
      notes: form.notes.trim(),
    };
    if (!cleaned.company || !cleaned.role || !cleaned.applied_date) {
      setValidationError("Company, role, and applied date are required.");
      return;
    }
    setValidationError("");
    onSave(cleaned);
  }

  return (
    <section className="form-page" aria-labelledby="form-title">
      <div className="page-heading compact-heading">
        <div>
          <button className="back-link" type="button" onClick={onCancel}>
            ← Back to applications
          </button>
          <p className="eyebrow">{isEditing ? "Update record" : "New opportunity"}</p>
          <h1 id="form-title">{isEditing ? "Edit application" : "Add application"}</h1>
          <p className="page-subtitle">
            Keep the details handy so your next follow-up is always easy.
          </p>
        </div>
      </div>

      <form className="application-form" onSubmit={handleSubmit}>
        {validationError && <div className="form-error" role="alert">{validationError}</div>}
        <div className="form-grid">
          <label htmlFor="company">
            Company <span className="required-mark">*</span>
            <input id="company" name="company" value={form.company} onChange={handleChange} placeholder="e.g. Google" maxLength={100} required />
          </label>
          <label htmlFor="role">
            Role <span className="required-mark">*</span>
            <input id="role" name="role" value={form.role} onChange={handleChange} placeholder="e.g. Product Designer" maxLength={150} required />
          </label>
          <label htmlFor="status">
            Status <span className="required-mark">*</span>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="rejected">Rejected</option>
              <option value="offer">Offer</option>
            </select>
          </label>
          <label htmlFor="applied_date">
            Applied date <span className="required-mark">*</span>
            <input id="applied_date" type="date" name="applied_date" value={form.applied_date} onChange={handleChange} required />
          </label>
          <label className="full-width" htmlFor="salary">
            Salary range
            <input id="salary" name="salary" value={form.salary} onChange={handleChange} placeholder="e.g. ₹18–22 LPA or $120k" maxLength={100} />
          </label>
          <label className="full-width" htmlFor="notes">
            Notes
            <textarea id="notes" name="notes" value={form.notes} onChange={handleChange} placeholder="Add referral details, interview notes, or next steps..." rows={5} />
          </label>
        </div>
        <div className="form-actions">
          <button className="button secondary" type="button" onClick={onCancel}>Cancel</button>
          <button className="button primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : isEditing ? "Save changes" : "Add application"}
          </button>
        </div>
      </form>
    </section>
  );
}
