import { request } from "./client.js";

export function fetchOptions(signal) {
  return request("/api/options", { signal });
}

export function fetchPatients({ search, ward, department, doctor, page }, signal) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (ward) params.set("ward", ward);
  if (department) params.set("department", department);
  if (doctor) params.set("doctor", doctor);
  params.set("page", String(page || 1));
  return request(`/api/patients?${params.toString()}`, { signal });
}

export function createPatient(payload) {
  return request("/api/patients", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePatient(id, payload) {
  return request(`/api/patients/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function dischargePatient(id) {
  return request(`/api/patients/${id}/discharge`, {
    method: "PATCH",
  });
}

export function deletePatient(id) {
  return request(`/api/patients/${id}`, {
    method: "DELETE",
  });
}
