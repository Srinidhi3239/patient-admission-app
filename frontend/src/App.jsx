import { useEffect, useState } from "react";
import { GENDERS, WARDS, DEPARTMENTS, DOCTORS, STATUSES } from "./constants";
import {
  fetchPatients,
  createPatient,
  updatePatient,
  dischargePatient,
  deletePatient,
} from "./api";

const WARD_CAPACITIES = {
  "General Ward": 30,
  ICU: 10,
  Emergency: 12,
  "Private Room": 15,
  "Pediatric Ward": 15,
};

const getTodayISO = () => new Date().toISOString().split("T")[0];

const getDaysOffsetISO = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
};

const getStayDays = (admissionDateStr) => {
  const start = new Date(admissionDateStr);
  const today = new Date(getTodayISO());
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Admitted today";
  return `${diff} day${diff === 1 ? "" : "s"}`;
};

const getInitials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const INITIAL_FORM = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: getTodayISO(),
  status: "Admitted",
};

const SAMPLE_PATIENTS = [
  {
    name: "Aarav Sharma",
    age: 46,
    gender: "Male",
    ward: "ICU",
    department: "Cardiology",
    doctor: "Dr. Ananya Rao",
    admission_date: getDaysOffsetISO(2),
    status: "Admitted",
  },
  {
    name: "Priya Nair",
    age: 31,
    gender: "Female",
    ward: "Private Room",
    department: "Neurology",
    doctor: "Dr. Vikram Nair",
    admission_date: getDaysOffsetISO(4),
    status: "Admitted",
  },
  {
    name: "Rohan Kulkarni",
    age: 58,
    gender: "Male",
    ward: "General Ward",
    department: "Orthopedics",
    doctor: "Dr. Meera Kulkarni",
    admission_date: getDaysOffsetISO(6),
    status: "Discharged",
  },
  {
    name: "Ananya Iyer",
    age: 9,
    gender: "Female",
    ward: "Pediatric Ward",
    department: "Pediatrics",
    doctor: "Dr. Rohan Deshmukh",
    admission_date: getDaysOffsetISO(1),
    status: "Admitted",
  },
  {
    name: "Karthik Gowda",
    age: 39,
    gender: "Male",
    ward: "Emergency",
    department: "General Medicine",
    doctor: "Dr. Siddharth Menon",
    admission_date: getTodayISO(),
    status: "Admitted",
  },
];

export default function App() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [nowText, setNowText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );

  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [banner, setBanner] = useState({ type: "", text: "" });

  const [statusTab, setStatusTab] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [filters, setFilters] = useState({
    search: "",
    ward: "",
    department: "",
    doctor: "",
  });

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setNowText(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadPatients = async (activeFilters = filters) => {
    try {
      setLoading(true);
      const data = await fetchPatients(activeFilters);
      setPatients(data);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPatients(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters]);

  const validateForm = () => {
    const errors = {};
    const trimmedName = form.name.trim();

    if (!trimmedName) {
      errors.name = "Name is required.";
    } else if (!/^[A-Za-z\s]+$/.test(trimmedName)) {
      errors.name = "Name must contain letters only.";
    }

    if (form.age === "" || form.age === null) {
      errors.age = "Age is required.";
    } else {
      const ageNum = Number(form.age);
      if (Number.isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
        errors.age = "Age must be a whole number between 0 and 120.";
      }
    }

    if (!form.gender) errors.gender = "Please select a gender.";
    if (!form.ward) errors.ward = "Please select a ward.";
    if (!form.department) errors.department = "Please select a department.";
    if (!form.doctor) errors.doctor = "Please select a doctor.";

    if (!form.admission_date) {
      errors.admission_date = "Admission date is required.";
    } else if (form.admission_date > getTodayISO()) {
      errors.admission_date = "Admission date cannot be in the future.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner({ type: "", text: "" });

    if (!validateForm()) return;

    const payload = {
      ...form,
      name: form.name.trim(),
      age: Number(form.age),
    };

    try {
      setSubmitting(true);
      if (editingId) {
        await updatePatient(editingId, payload);
        setBanner({ type: "success", text: `Updated record for ${payload.name}.` });
      } else {
        await createPatient(payload);
        setBanner({ type: "success", text: `${payload.name} admitted to ${payload.ward}.` });
      }
      resetForm();
      await loadPatients(filters);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadSampleData = async () => {
    setBanner({ type: "", text: "" });
    try {
      setSeeding(true);
      for (const sample of SAMPLE_PATIENTS) {
        await createPatient(sample);
      }
      setBanner({ type: "success", text: "Loaded 5 sample hospital admission records." });
      await loadPatients(filters);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSeeding(false);
    }
  };

  const handleExportCSV = () => {
    if (visiblePatients.length === 0) return;
    const headers = [
      "Patient ID",
      "Name",
      "Age",
      "Gender",
      "Ward",
      "Department",
      "Doctor",
      "Admission Date",
      "Status",
    ];
    const rows = visiblePatients.map((p) => [
      `PT-${1000 + p.id}`,
      `"${p.name.replace(/"/g, '""')}"`,
      p.age,
      p.gender,
      `"${p.ward}"`,
      `"${p.department}"`,
      `"${p.doctor}"`,
      p.admission_date,
      p.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `patient-registry-${getTodayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setForm({ ...INITIAL_FORM, admission_date: getTodayISO() });
    setEditingId(null);
    setFieldErrors({});
  };

  const startEdit = (patient) => {
    setBanner({ type: "", text: "" });
    setFieldErrors({});
    setEditingId(patient.id);
    setForm({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      ward: patient.ward,
      department: patient.department,
      doctor: patient.doctor,
      admission_date: patient.admission_date,
      status: patient.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDischarge = async (patient) => {
    setBanner({ type: "", text: "" });
    try {
      await dischargePatient(patient.id);
      setBanner({ type: "success", text: `${patient.name} has been marked as Discharged.` });
      if (selectedPatient?.id === patient.id) {
        setSelectedPatient({ ...patient, status: "Discharged" });
      }
      await loadPatients(filters);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePatient(deleteTarget.id);
      if (editingId === deleteTarget.id) resetForm();
      if (selectedPatient?.id === deleteTarget.id) setSelectedPatient(null);
      setBanner({ type: "success", text: `Deleted record for ${deleteTarget.name}.` });
      setDeleteTarget(null);
      await loadPatients(filters);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
      setDeleteTarget(null);
    }
  };

  const clearFilters = () => {
    setFilters({ search: "", ward: "", department: "", doctor: "" });
    setStatusTab("All");
    setSortBy("newest");
  };

  const toggleWardFilter = (wardName) => {
    setFilters((prev) => ({
      ...prev,
      ward: prev.ward === wardName ? "" : wardName,
    }));
  };

  const filteredByStatus =
    statusTab === "All"
      ? patients
      : patients.filter((p) => p.status === statusTab);

  const visiblePatients = [...filteredByStatus].sort((a, b) => {
    if (sortBy === "oldest") return a.id - b.id;
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "age_desc") return b.age - a.age;
    return b.id - a.id;
  });

  const admittedPatients = patients.filter((p) => p.status === "Admitted");
  const admittedCount = admittedPatients.length;
  const dischargedCount = patients.filter((p) => p.status === "Discharged").length;
  const criticalCount = admittedPatients.filter(
    (p) => p.ward === "ICU" || p.ward === "Emergency"
  ).length;
  const totalBeds = Object.values(WARD_CAPACITIES).reduce((sum, cap) => sum + cap, 0);
  const occupancyPct = Math.round((admittedCount / totalBeds) * 100);

  const getWardClass = (ward) => {
    if (ward === "ICU") return "ward-pill ward-icu";
    if (ward === "Emergency") return "ward-pill ward-emergency";
    return "ward-pill";
  };

  return (
    <div className="app-container">
      {/* Clinical Top Bar */}
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-icon">+</div>
          <div className="brand">
            <h1>MedCare Clinical Command</h1>
            <p>Inpatient Admission, Ward Allocation & Discharge Desk</p>
          </div>
        </div>

        <div className="header-actions">
          <span className="clock-pill">{nowText}</span>
          <span className="live-indicator">
            <span className="live-dot" />
            Desk Online
          </span>
          {patients.length > 0 && (
            <button type="button" className="btn-header" onClick={handleExportCSV}>
              Export CSV
            </button>
          )}
          {patients.length === 0 && (
            <button
              type="button"
              className="btn-header primary-accent"
              onClick={handleLoadSampleData}
              disabled={seeding}
            >
              {seeding ? "Loading..." : "+ Load Sample Patients"}
            </button>
          )}
        </div>
      </header>

      {/* KPI Metrics Row */}
      <section className="kpi-grid">
        <div className="kpi-card accent-blue">
          <span className="kpi-label">Total Registry</span>
          <span className="kpi-value">{patients.length}</span>
          <span className="kpi-sub">All recorded admissions</span>
        </div>
        <div className="kpi-card accent-green">
          <span className="kpi-label">Currently Admitted</span>
          <span className="kpi-value">{admittedCount}</span>
          <span className="kpi-sub">
            {occupancyPct}% of {totalBeds} total hospital beds
          </span>
        </div>
        <div className="kpi-card accent-red">
          <span className="kpi-label">ICU / Emergency</span>
          <span className="kpi-value">{criticalCount}</span>
          <span className="kpi-sub">High-priority critical beds</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Discharged</span>
          <span className="kpi-value">{dischargedCount}</span>
          <span className="kpi-sub">Completed care episodes</span>
        </div>
      </section>

      {/* Clinical Bed Capacity & Department Workload Analytics */}
      <section className="analytics-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Live Ward Bed Capacity</h2>
              <p className="card-subtitle">Click any ward card to filter active admissions</p>
            </div>
            {filters.ward && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFilters((prev) => ({ ...prev, ward: "" }))}
              >
                Clear Ward Filter
              </button>
            )}
          </div>
          <div className="ward-bars">
            {WARDS.map((wardName) => {
              const capacity = WARD_CAPACITIES[wardName] || 20;
              const occupied = admittedPatients.filter((p) => p.ward === wardName).length;
              const pct = Math.min(100, Math.round((occupied / capacity) * 100));
              const fillClass =
                pct >= 80 ? "progress-fill high" : pct >= 50 ? "progress-fill medium" : "progress-fill";

              return (
                <button
                  key={wardName}
                  type="button"
                  className={`ward-tile ${filters.ward === wardName ? "selected" : ""}`}
                  onClick={() => toggleWardFilter(wardName)}
                >
                  <div className="ward-tile-top">
                    <span>{wardName}</span>
                    <span className="ward-count">
                      {occupied}/{capacity}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className={fillClass} style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department Caseload</h2>
              <p className="card-subtitle">Active admitted patients by specialty</p>
            </div>
          </div>
          <div className="dept-list">
            {DEPARTMENTS.map((dept) => {
              const count = admittedPatients.filter((p) => p.department === dept).length;
              const pct =
                admittedCount > 0 ? Math.round((count / admittedCount) * 100) : 0;
              return (
                <div key={dept} className="dept-row">
                  <div className="dept-row-top">
                    <span>{dept}</span>
                    <span>
                      {count} patient{count === 1 ? "" : "s"} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {banner.text && (
        <div className={banner.type === "error" ? "alert-error" : "alert-success"}>
          {banner.text}
        </div>
      )}

      <div className="main-grid">
        {/* Left Panel: Admission Form */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {editingId ? `Edit Patient #PT-${1000 + editingId}` : "New Patient Admission"}
              </h2>
              <p className="card-subtitle">All fields marked * are mandatory</p>
            </div>
            {editingId && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Patient Full Name *</label>
              <input
                id="name"
                name="name"
                type="text"
                className={fieldErrors.name ? "input-error" : ""}
                placeholder="e.g. Aarav Sharma"
                value={form.name}
                onChange={handleChange}
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="age">Age (0–120) *</label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="0"
                  max="120"
                  className={fieldErrors.age ? "input-error" : ""}
                  placeholder="e.g. 34"
                  value={form.age}
                  onChange={handleChange}
                />
                {fieldErrors.age && <span className="field-error">{fieldErrors.age}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="gender">Gender *</label>
                <select
                  id="gender"
                  name="gender"
                  className={fieldErrors.gender ? "input-error" : ""}
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                {fieldErrors.gender && <span className="field-error">{fieldErrors.gender}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="ward">Assigned Ward *</label>
              <select
                id="ward"
                name="ward"
                className={fieldErrors.ward ? "input-error" : ""}
                value={form.ward}
                onChange={handleChange}
              >
                <option value="">Select Ward</option>
                {WARDS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              {fieldErrors.ward && <span className="field-error">{fieldErrors.ward}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="department">Medical Department *</label>
              <select
                id="department"
                name="department"
                className={fieldErrors.department ? "input-error" : ""}
                value={form.department}
                onChange={handleChange}
              >
                <option value="">Select Department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {fieldErrors.department && (
                <span className="field-error">{fieldErrors.department}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="doctor">Attending Physician *</label>
              <select
                id="doctor"
                name="doctor"
                className={fieldErrors.doctor ? "input-error" : ""}
                value={form.doctor}
                onChange={handleChange}
              >
                <option value="">Select Doctor</option>
                {DOCTORS.map((doc) => (
                  <option key={doc} value={doc}>
                    {doc}
                  </option>
                ))}
              </select>
              {fieldErrors.doctor && <span className="field-error">{fieldErrors.doctor}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="admission_date">Admission Date *</label>
                <input
                  id="admission_date"
                  name="admission_date"
                  type="date"
                  max={getTodayISO()}
                  className={fieldErrors.admission_date ? "input-error" : ""}
                  value={form.admission_date}
                  onChange={handleChange}
                />
                {fieldErrors.admission_date && (
                  <span className="field-error">{fieldErrors.admission_date}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="status">Admission Status *</label>
                <select id="status" name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="btn-group">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Admit Patient"}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Right Panel: Patient Directory */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Inpatient Directory</h2>
              <p className="card-subtitle">
                Showing {visiblePatients.length} of {patients.length} records
              </p>
            </div>

            <div className="toolbar-right">
              <div className="status-tabs">
                {["All", "Admitted", "Discharged"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`tab-btn ${statusTab === tab ? "active" : ""}`}
                    onClick={() => setStatusTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <select
                className="sort-select"
                aria-label="Sort patients"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name (A–Z)</option>
                <option value="age_desc">Age (High–Low)</option>
              </select>
            </div>
          </div>

          <div className="filters-bar">
            <input
              type="text"
              placeholder="Search patient by name..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            />

            <select
              value={filters.ward}
              onChange={(e) => setFilters((prev) => ({ ...prev, ward: e.target.value }))}
            >
              <option value="">All Wards</option>
              {WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>

            <select
              value={filters.department}
              onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value }))}
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={filters.doctor}
              onChange={(e) => setFilters((prev) => ({ ...prev, doctor: e.target.value }))}
            >
              <option value="">All Doctors</option>
              {DOCTORS.map((doc) => (
                <option key={doc} value={doc}>
                  {doc}
                </option>
              ))}
            </select>

            <button type="button" className="btn btn-secondary" onClick={clearFilters}>
              Reset
            </button>
          </div>

          {loading ? (
            <div className="empty-state">Loading patient records...</div>
          ) : visiblePatients.length === 0 ? (
            <div className="empty-state">
              No patient records match your filters. Add a patient, load sample records, or click
              Reset.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Demographics</th>
                    <th>Ward</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Admitted</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePatients.map((patient) => (
                    <tr key={patient.id}>
                      <td data-label="Patient">
                        <div
                          className="patient-cell"
                          onClick={() => setSelectedPatient(patient)}
                          title="Click to view clinical admission slip"
                        >
                          <div className="avatar">{getInitials(patient.name)}</div>
                          <div className="patient-meta">
                            <strong>{patient.name}</strong>
                            <span className="patient-id">#PT-{1000 + patient.id}</span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Demographics">
                        {patient.age} yrs • {patient.gender}
                      </td>
                      <td data-label="Ward">
                        <span className={getWardClass(patient.ward)}>{patient.ward}</span>
                      </td>
                      <td data-label="Department">{patient.department}</td>
                      <td data-label="Doctor">{patient.doctor}</td>
                      <td data-label="Admitted">
                        {patient.admission_date}
                        <span className="days-sub">{getStayDays(patient.admission_date)}</span>
                      </td>
                      <td data-label="Status">
                        <span
                          className={`badge ${
                            patient.status === "Admitted"
                              ? "badge-admitted"
                              : "badge-discharged"
                          }`}
                        >
                          {patient.status}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-view btn-sm"
                            onClick={() => setSelectedPatient(patient)}
                          >
                            Slip
                          </button>
                          {patient.status === "Admitted" && (
                            <button
                              type="button"
                              className="btn btn-discharge btn-sm"
                              onClick={() => handleDischarge(patient)}
                            >
                              Discharge
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-edit btn-sm"
                            onClick={() => startEdit(patient)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-delete btn-sm"
                            onClick={() => setDeleteTarget(patient)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Patient Admission / Discharge Slip Modal */}
      {selectedPatient && (
        <div className="modal-backdrop" onClick={() => setSelectedPatient(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="slip-header">
              <div>
                <h3>MedCare Clinical Summary</h3>
                <span className="patient-id">Registry ID: #PT-{1000 + selectedPatient.id}</span>
              </div>
              <span
                className={`badge ${
                  selectedPatient.status === "Admitted" ? "badge-admitted" : "badge-discharged"
                }`}
              >
                {selectedPatient.status}
              </span>
            </div>

            <div className="slip-grid">
              <div className="slip-item">
                <span>Patient Name</span>
                <strong>{selectedPatient.name}</strong>
              </div>
              <div className="slip-item">
                <span>Age / Gender</span>
                <strong>
                  {selectedPatient.age} yrs • {selectedPatient.gender}
                </strong>
              </div>
              <div className="slip-item">
                <span>Assigned Ward</span>
                <strong>{selectedPatient.ward}</strong>
              </div>
              <div className="slip-item">
                <span>Department</span>
                <strong>{selectedPatient.department}</strong>
              </div>
              <div className="slip-item">
                <span>Attending Doctor</span>
                <strong>{selectedPatient.doctor}</strong>
              </div>
              <div className="slip-item">
                <span>Admission Date</span>
                <strong>
                  {selectedPatient.admission_date} ({getStayDays(selectedPatient.admission_date)})
                </strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => window.print()}
              >
                Print Slip
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedPatient(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3>Confirm Record Deletion</h3>
            <p>
              Are you sure you want to permanently remove{" "}
              <strong>
                {deleteTarget.name} (#PT-{1000 + deleteTarget.id})
              </strong>{" "}
              from the hospital registry? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-delete" onClick={confirmDelete}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}