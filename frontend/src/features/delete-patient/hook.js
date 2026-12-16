import { useEffect, useRef, useState } from "react";
import { deletePatient } from "../../api/patients.js";

export function useDeletePatient({ onDeleted, onShowToast }) {
  const [deletingPatient, setDeletingPatient] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const cancelRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    if (deletingPatient) {
      cancelRef.current?.focus();
    }
  }, [deletingPatient]);

  function restoreFocus() {
    const target = openerRef.current;
    openerRef.current = null;
    if (target && typeof target.focus === "function") {
      requestAnimationFrame(() => target.focus());
    }
  }

  function openDelete(patient, triggerEl) {
    openerRef.current = triggerEl || document.activeElement;
    setErrorMessage("");
    setDeletingPatient(patient);
  }

  function close() {
    setDeletingPatient(null);
    setErrorMessage("");
    restoreFocus();
  }

  async function confirmDelete() {
    if (submitting || !deletingPatient) return;
    const target = deletingPatient;
    setSubmitting(true);
    setErrorMessage("");
    try {
      await deletePatient(target.id);
      setDeletingPatient(null);
      onShowToast(`${target.name} removed`);
      onDeleted();
      restoreFocus();
    } catch {
      setErrorMessage("Could not delete patient. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return {
    deletingPatient,
    submitting,
    errorMessage,
    cancelRef,
    openDelete,
    close,
    confirmDelete,
  };
}
