import { useCallback, useEffect, useRef, useState } from "react";
import { useDeletePatient } from "../delete-patient/hook.js";
import { useFilters } from "../filters/hook.js";
import { usePatientForm } from "../patient-form/hook.js";
import { usePatientList } from "../patient-list/hook.js";

export function useDashboard() {
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(""), 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const filters = useFilters();
  const list = usePatientList({
    debouncedSearch: filters.debouncedSearch,
    ward: filters.ward,
    department: filters.department,
    doctor: filters.doctor,
    onShowToast: showToast,
  });

  const form = usePatientForm({
    options: filters.options,
    onCreated: list.handleAfterCreate,
    onUpdated: list.reload,
    onShowToast: showToast,
  });

  const deleteDialog = useDeletePatient({
    onDeleted: list.handleAfterDelete,
    onShowToast: showToast,
  });

  function onSearchChange(value) {
    filters.setSearchInput(value);
    list.setPage(1);
  }

  function onWardChange(value) {
    filters.setWard(value);
    list.setPage(1);
  }

  function onDepartmentChange(value) {
    filters.setDepartment(value);
    list.setPage(1);
  }

  function onDoctorChange(value) {
    filters.setDoctor(value);
    list.setPage(1);
  }

  function onClearFilters() {
    filters.clearFilters();
    list.setPage(1);
  }

  return {
    toastMessage,
    filters: {
      ...filters,
      onSearchChange,
      onWardChange,
      onDepartmentChange,
      onDoctorChange,
      onClearFilters,
    },
    list: {
      ...list,
      error: list.error || filters.optionsError,
    },
    form,
    deleteDialog,
  };
}
 