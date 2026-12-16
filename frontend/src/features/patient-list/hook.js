import { useEffect, useState } from "react";
import { dischargePatient, fetchPatients } from "../../api/patients.js";

export function usePatientList({
  debouncedSearch,
  ward,
  department,
  doctor,
  onShowToast,
}) {
  const [patients, setPatients] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [dischargingId, setDischargingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);

    fetchPatients(
      {
        search: debouncedSearch,
        ward,
        department,
        doctor,
        page,
      },
      controller.signal
    )
      .then((data) => {
        setPatients(data.items || []);
        setTotal(data.total ?? 0);
        setPageSize(data.page_size || 20);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedSearch, ward, department, doctor, page, reloadKey]);

  function reload() {
    setReloadKey((k) => k + 1);
  }

  function handleAfterCreate() {
    if (page !== 1) {
      setPage(1);
    } else {
      reload();
    }
  }

  function handleAfterDelete() {
    if (patients.length === 1 && page > 1) {
      setPage((p) => p - 1);
    } else {
      reload();
    }
  }

  async function handleDischarge(patient) {
    if (dischargingId !== null) return;
    setDischargingId(patient.id);
    try {
      const updated = await dischargePatient(patient.id);
      setPatients((prev) =>
        prev.map((item) => (item.id === patient.id ? updated : item))
      );
      onShowToast(`${patient.name} marked as discharged`);
    } catch {
      onShowToast("Could not discharge patient");
    } finally {
      setDischargingId(null);
    }
  }

  return {
    patients,
    total,
    page,
    setPage,
    pageSize,
    loading,
    error,
    dischargingId,
    reload,
    handleAfterCreate,
    handleAfterDelete,
    handleDischarge,
  };
}
