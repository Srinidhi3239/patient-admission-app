const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "https://patient-admission-app-peof.onrender.com";

async function handleResponse(response) {
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong with the request.");
  }
  return data;
}

export async function fetchPatients(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.append("search", filters.search);
  if (filters.ward) params.append("ward", filters.ward);
  if (filters.department) params.append("department", filters.department);
  if (filters.doctor) params.append("doctor", filters.doctor);

  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/patients${queryString ? `?${queryString}` : ""}`;
  const res = await fetch(url);
  return handleResponse(res);
}

export async function createPatient(payload) {
  const res = await fetch(`${API_BASE_URL}/api/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updatePatient(id, payload) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function dischargePatient(id) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${id}/discharge`, {
    method: "PATCH",
  });
  return handleResponse(res);
}

export async function deletePatient(id) {
  const res = await fetch(`${API_BASE_URL}/api/patients/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}