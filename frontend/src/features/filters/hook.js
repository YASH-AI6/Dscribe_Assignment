import { useEffect, useState } from "react";
import { fetchOptions } from "../../api/patients.js";

const EMPTY_OPTIONS = {
  genders: [],
  wards: [],
  departments: [],
  doctors: [],
  statuses: ["Admitted", "Discharged"],
};

export function useFilters() {
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [optionsError, setOptionsError] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [ward, setWard] = useState("");
  const [department, setDepartment] = useState("");
  const [doctor, setDoctor] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchOptions(controller.signal)
      .then((data) => {
        if (data) setOptions(data);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setOptionsError(true);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  function clearFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setWard("");
    setDepartment("");
    setDoctor("");
  }

  const hasActiveFilters = Boolean(
    debouncedSearch || searchInput.trim() || ward || department || doctor
  );

  return {
    options,
    optionsError,
    searchInput,
    setSearchInput,
    debouncedSearch,
    ward,
    setWard,
    department,
    setDepartment,
    doctor,
    setDoctor,
    hasActiveFilters,
    clearFilters,
  };
}
