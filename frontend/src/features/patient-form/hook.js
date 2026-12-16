import { useEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client.js";
import { createPatient, updatePatient } from "../../api/patients.js";
import { getIstToday } from "../../utils/date.js";
import { validatePatientForm } from "./validation.js";

function buildInitialValues(patient) {
  return {
    name: patient?.name ?? "",
    age: patient?.age != null ? String(patient.age) : "",
    gender: patient?.gender ?? "",
    ward: patient?.ward ?? "",
    department: patient?.department ?? "",
    doctor: patient?.doctor ?? "",
    admission_date: patient?.admission_date ?? "",
    status: patient?.status ?? "Admitted",
  };
}

export function usePatientForm({ options, onCreated, onUpdated, onShowToast }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [values, setValues] = useState(() => buildInitialValues(null));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nameInputRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      nameInputRef.current?.focus();
    }
  }, [isOpen, editingPatient]);

  function restoreFocus() {
    const target = openerRef.current;
    openerRef.current = null;
    if (target && typeof target.focus === "function") {
      requestAnimationFrame(() => target.focus());
    }
  }

  function openForm(patient, triggerEl) {
    openerRef.current = triggerEl || document.activeElement;
    setEditingPatient(patient);
    setValues(buildInitialValues(patient));
    setErrors({});
    setFormError("");
    setIsOpen(true);
  }

  function openAdd(triggerEl) {
    openForm(null, triggerEl);
  }

  function openEdit(patient, triggerEl) {
    openForm(patient, triggerEl);
  }

  function close() {
    setIsOpen(false);
    setEditingPatient(null);
    restoreFocus();
  }

  function handleChange(field, nextValue) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (formError) setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const clientErrors = validatePatientForm(values, options);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      ...values,
      name: values.name.trim(),
      age: Number(values.age.trim()),
    };

    setSubmitting(true);
    setFormError("");
    try {
      if (editingPatient) {
        await updatePatient(editingPatient.id, payload);
        close();
        onUpdated();
        onShowToast("Patient updated");
      } else {
        await createPatient(payload);
        close();
        onCreated();
        onShowToast("Patient saved");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setErrors(err.fieldErrors);
          if (err.fieldErrors.body) setFormError(err.fieldErrors.body);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError("Could not save patient. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return {
    isOpen,
    isEdit: Boolean(editingPatient),
    values,
    errors,
    formError,
    submitting,
    maxDate: getIstToday(),
    nameInputRef,
    openAdd,
    openEdit,
    close,
    handleChange,
    handleSubmit,
  };
}
