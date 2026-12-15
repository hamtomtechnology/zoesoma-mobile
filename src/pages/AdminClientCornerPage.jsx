import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Download,
  Edit3,
  FolderPlus,
  Printer,
  RefreshCw,
  UserPlus,
  Users,
} from "lucide-react";
import LoadingState from "../components/LoadingState";
import { api, getData } from "../services/api";

const money = (value) =>
  `$${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const label = (value) =>
  String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[
        character
      ])
  );
const recordsOf = (data) =>
  Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];

export default function AdminClientCornerPage({ category = "client" }) {
  const isStudentCorner = category === "student";
  const cornerLabel = isStudentCorner ? "STUDENT CORNER" : "CLIENT CORNER";
  const recordLabel = isStudentCorner ? "student" : "client";
  const batchEndpoint = `/admin/client-corner/batches?beneficiary_type=${category}`;
  const [view, setView] = useState("batches");
  const [batches, setBatches] = useState(null);
  const [batch, setBatch] = useState(null);
  const [project, setProject] = useState(null);
  const [clients, setClients] = useState(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    name: "",
    client_id: "",
    capital_invested: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const request = async (path, options = {}) => {
    const response = await api.request({ url: path, ...options });
    return response.data?.data ?? response.data;
  };
  const loadBatches = async () => {
    setLoading(true);
    setError("");
    try {
      setBatches(recordsOf(await getData(batchEndpoint)));
      setView("batches");
      setBatch(null);
      setProject(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  const openBatch = async (batchId) => {
    setLoading(true);
    setError("");
    try {
      setBatch(
        await getData(
          `/admin/client-corner/batches/${batchId}?beneficiary_type=${category}`
        )
      );
      setView("batch");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  const openProject = async (batchId, projectId) => {
    setLoading(true);
    setError("");
    try {
      const data = await getData(
        `/admin/client-corner/batches/${batchId}/projects/${projectId}/clients?per_page=100&beneficiary_type=${category}`
      );
      setClients(recordsOf(data?.clients || data));
      setProject(
        (batch?.projects || []).find(
          (item) => String(item.id) === String(projectId)
        ) || { id: projectId, project_key: "project" }
      );
      setView("clients");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadBatches();
  }, [batchEndpoint]);
  const filteredClients = useMemo(
    () =>
      (clients || []).filter((client) => {
        const text = `${client.full_name || ""} ${
          client.client_code || ""
        }`.toLowerCase();
        return (
          (!query.trim() || text.includes(query.trim().toLowerCase())) &&
          (status === "all" ||
            (status === "assigned" ? client.assigned : !client.assigned))
        );
      }),
    [clients, query, status]
  );
  const selectedBatchId = batch?.id;
  const submitBatch = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await request("/admin/client-corner/batches", {
        method: "POST",
        data: { name: form.name.trim(), beneficiary_type: category },
      });
      setModal(null);
      setForm({ name: "", client_id: "", capital_invested: "" });
      setMessage(
        `${isStudentCorner ? "Student" : "Client"} batch created successfully.`
      );
      await loadBatches();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };
  const submitAssignment = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const path = `/admin/client-corner/batches/${selectedBatchId}/projects/${
        project.id
      }/assignments${
        modal.mode === "edit" ? `/${modal.assignment.id}` : ""
      }?beneficiary_type=${category}`;
      await request(path, {
        method: modal.mode === "edit" ? "PATCH" : "POST",
        data:
          modal.mode === "edit"
            ? { capital_invested: Number(form.capital_invested) }
            : {
                client_id: Number(form.client_id),
                capital_invested: Number(form.capital_invested),
              },
      });
      setModal(null);
      setForm({ name: "", client_id: "", capital_invested: "" });
      setMessage(
        modal.mode === "edit"
          ? "Assignment updated successfully."
          : "Project assigned successfully."
      );
      await openProject(selectedBatchId, project.id);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };
  const unassign = async (client) => {
    if (!window.confirm(`Unassign ${client.full_name} from this project?`))
      return;
    setSaving(true);
    setError("");
    try {
      await request(
        `/admin/client-corner/batches/${selectedBatchId}/projects/${project.id}/assignments/${client.assignment_id}?beneficiary_type=${category}`,
        { method: "DELETE" }
      );
      setMessage("Client unassigned.");
      await openProject(selectedBatchId, project.id);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };
  const exportCsv = () => {
    if (!filteredClients.length) return;
    const csv = [
      [
        "Client Name",
        "Reference Code",
        "Capital Invested",
        "Assignment Status",
      ],
      ...filteredClients.map((client) => [
        client.full_name,
        client.client_code || "",
        client.assigned ? Number(client.capital_invested).toFixed(2) : "",
        client.assigned ? "Assigned" : "Not assigned",
      ]),
    ]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${batch?.name || "client-batch"}-${
      project?.project_key || "project"
    }-clients.csv`.replace(/[^a-z0-9._-]/gi, "-");
    link.click();
    URL.revokeObjectURL(url);
  };
  const printClients = () => {
    const popup = window.open("", "_blank");
    if (!popup) {
      setError("Please allow pop-ups to print this client list.");
      return;
    }
    popup.document.write(
      `<title>${esc(batch?.name)} - ${esc(
        label(project?.project_key)
      )}</title><style>body{font-family:Arial;color:#123a50;padding:28px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:10px;text-align:left;border-bottom:1px solid #dbe7ea}th{background:#123a50;color:white}</style><h1>${esc(
        batch?.name
      )} - ${esc(label(project?.project_key))}</h1><p>${
        filteredClients.length
      } matching clients</p><table><tr><th>Client Name</th><th>Reference Code</th><th>Capital Invested</th><th>Status</th></tr>${filteredClients
        .map(
          (client) =>
            `<tr><td>${esc(client.full_name)}</td><td>${esc(
              client.client_code || ""
            )}</td><td>${
              client.assigned ? money(client.capital_invested) : "—"
            }</td><td>${
              client.assigned ? "Assigned" : "Not assigned"
            }</td></tr>`
        )
        .join("")}</table>`
    );
    popup.document.close();
    setTimeout(() => popup.print(), 250);
  };

  if (loading && !batches && !batch)
    return <LoadingState label={`Loading ${cornerLabel}...`} />;
  return (
    <div className="page-stack client-corner-mobile">
      <header className="page-heading">
        <div>
          <p className="eyebrow">{cornerLabel}</p>
          <h1>
            {view === "batches"
              ? "Project batches"
              : view === "batch"
              ? batch?.name
              : `${batch?.name || "Batch"} · ${label(project?.project_key)}`}
          </h1>
          <p>
            {view === "batches"
              ? `Create batches, choose project sectors, and manage approved ${recordLabel} assignments.`
              : view === "batch"
              ? `Choose a project sector to view and manage its ${recordLabel} assignments.`
              : `Filter approved ${recordLabel}s, assign projects, and review existing investments.`}
          </p>
        </div>
        <button
          className="icon-button icon-button--outlined"
          onClick={() =>
            view === "batches"
              ? loadBatches()
              : view === "batch"
              ? openBatch(batch.id)
              : openProject(selectedBatchId, project.id)
          }
          aria-label={`Refresh ${cornerLabel}`}
        >
          <RefreshCw size={18} />
        </button>
      </header>
      {error && <div className="notice notice--error">{error}</div>}
      {message && (
        <div className="notice notice--success">
          {message}
          <button
            className="notice-dismiss"
            onClick={() => setMessage("")}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}
      {view === "batches" && (
        <>
          <div className="client-corner-actions">
            <button
              className="primary-button"
              onClick={() => {
                setForm({ name: "", client_id: "", capital_invested: "" });
                setModal({ mode: "batch" });
              }}
            >
              <FolderPlus size={17} /> Create batch
            </button>
          </div>
          {!batches?.length ? (
            <section className="empty-state">
              <BriefcaseBusiness size={25} />
              <strong>No batches yet</strong>
              <p>
                Create a batch to start organizing project sectors and client
                investments.
              </p>
            </section>
          ) : (
            <section className="client-batch-grid">
              {batches.map((item) => (
                <article className="client-batch-card" key={item.id}>
                  <span className="eyebrow">
                    {isStudentCorner ? "STUDENT BATCH" : "CLIENT BATCH"}
                  </span>
                  <h2>{item.name}</h2>
                  <p>
                    {item.project_count ?? item.projects?.length ?? 0} available
                    project sectors
                  </p>
                  <button
                    className="secondary-button"
                    onClick={() => openBatch(item.id)}
                  >
                    Open batch <ArrowLeft size={15} />
                  </button>
                </article>
              ))}
            </section>
          )}
        </>
      )}
      {view === "batch" && (
        <>
          <button className="client-corner-back" onClick={loadBatches}>
            <ArrowLeft size={17} /> All batches
          </button>
          <section className="client-project-grid">
            {(batch?.projects || []).map((item) => (
              <article className="client-project-card" key={item.id}>
                <span className="eyebrow">PROJECT</span>
                <h2>{label(item.project_key)}</h2>
                <p>
                  {item.assignment_count ?? 0} assigned {recordLabel}
                  {item.assignment_count === 1 ? "" : "s"}
                </p>
                <button
                  className="secondary-button"
                  onClick={() => openProject(batch.id, item.id)}
                >
                  View clients <Users size={16} />
                </button>
              </article>
            ))}
          </section>
        </>
      )}
      {view === "clients" && (
        <>
          <button
            className="client-corner-back"
            onClick={() => openBatch(batch.id)}
          >
            <ArrowLeft size={17} /> Back to batch
          </button>
          <section className="client-assignment-panel">
            <div className="client-assignment-tools">
              <label>
                Search {recordLabel}s
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or reference code"
                />
              </label>
              <label>
                Assignment status
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="all">All {recordLabel}s</option>
                  <option value="assigned">Assigned</option>
                  <option value="unassigned">Not assigned</option>
                </select>
              </label>
              <div>
                <button
                  className="secondary-button client-export-button"
                  onClick={printClients}
                >
                  <Printer size={16} /> Print
                </button>
                <button
                  className="secondary-button client-export-button"
                  onClick={exportCsv}
                >
                  <Download size={16} /> CSV
                </button>
              </div>
            </div>
            <p className="client-results-count">
              {filteredClients.length} matching {recordLabel}
              {filteredClients.length === 1 ? "" : "s"}
            </p>
            {!filteredClients.length ? (
              <div className="empty-state">
                <Users size={24} />
                <strong>No matching approved {recordLabel}s</strong>
                <p>
                  Approved {recordLabel}s will appear here for this project.
                </p>
              </div>
            ) : (
              <div className="client-assignment-list">
                {filteredClients.map((client) => (
                  <article className="client-assignment-row" key={client.id}>
                    <span className="record-avatar">
                      {String(client.full_name || "ZS")
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                    <div>
                      <strong>{client.full_name}</strong>
                      <small>{client.client_code || "Not assigned"}</small>
                      <small>
                        {client.assigned
                          ? money(client.capital_invested)
                          : "No investment assigned"}
                      </small>
                    </div>
                    <span
                      className={`assignment-status assignment-status--${
                        client.assigned ? "assigned" : "unassigned"
                      }`}
                    >
                      {client.assigned ? "Assigned" : "Not assigned"}
                    </span>
                    <div className="client-assignment-actions">
                      {client.assigned ? (
                        <>
                          <button
                            className="secondary-button"
                            onClick={() => {
                              setForm({
                                name: "",
                                client_id: client.id,
                                capital_invested: client.capital_invested || "",
                              });
                              setModal({ mode: "edit", assignment: client });
                            }}
                          >
                            <Edit3 size={14} /> Edit capital
                          </button>
                          <button
                            className="text-button danger-text"
                            onClick={() => unassign(client)}
                          >
                            Unassign
                          </button>
                        </>
                      ) : (
                        <button
                          className="primary-button"
                          onClick={() => {
                            setForm({
                              name: "",
                              client_id: client.id,
                              capital_invested: "",
                            });
                            setModal({ mode: "assign", client });
                          }}
                        >
                          <UserPlus size={14} /> Assign project
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
      {modal?.mode === "batch" && (
        <div className="client-corner-modal-backdrop">
          <form className="client-corner-modal" onSubmit={submitBatch}>
            <button
              type="button"
              className="client-corner-modal-close"
              onClick={() => setModal(null)}
            >
              ×
            </button>
            <p className="eyebrow">
              NEW {isStudentCorner ? "STUDENT" : "CLIENT"} BATCH
            </p>
            <h2>Create batch</h2>
            <label>
              Batch name
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                placeholder="e.g. Piggery Batch 002"
              />
            </label>
            <div className="client-corner-modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary-button" disabled={saving}>
                {saving ? "Creating..." : "Create batch"}
              </button>
            </div>
          </form>
        </div>
      )}
      {(modal?.mode === "assign" || modal?.mode === "edit") && (
        <div className="client-corner-modal-backdrop">
          <form className="client-corner-modal" onSubmit={submitAssignment}>
            <button
              type="button"
              className="client-corner-modal-close"
              onClick={() => setModal(null)}
            >
              ×
            </button>
            <p className="eyebrow">
              {modal.mode === "edit" ? "EDIT CAPITAL" : "ASSIGN PROJECT"}
            </p>
            <h2>
              {modal.mode === "edit"
                ? "Edit investment"
                : `Assign approved ${recordLabel}`}
            </h2>
            <div className="client-corner-context">
              <span>
                {isStudentCorner ? "Student" : "Client"}
                <strong>
                  {modal.client?.full_name ||
                    modal.assignment?.full_name ||
                    "Selected client"}
                </strong>
              </span>
              <span>
                Batch<strong>{batch?.name}</strong>
              </span>
              <span>
                Project<strong>{label(project?.project_key)}</strong>
              </span>
            </div>
            <label>
              Capital invested
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.capital_invested}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    capital_invested: event.target.value,
                  }))
                }
                placeholder="0.00"
              />
            </label>
            <div className="client-corner-modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary-button" disabled={saving}>
                {saving
                  ? "Saving..."
                  : modal.mode === "edit"
                  ? "Save capital"
                  : "Assign project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
