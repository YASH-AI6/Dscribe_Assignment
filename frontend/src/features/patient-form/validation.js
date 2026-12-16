import { getIstToday, isValidIsoDate } from "../../utils/date.js";

const NAME_PATTERN = /^[A-Za-z]+( [A-Za-z]+)*$/;

export function validatePatientForm(values, options) {
  const errors = {};

  const trimmedName = String(values.name ?? "").trim();
  if (!trimmedName) {
    errors.name = "Name is required";
  } else if (!NAME_PATTERN.test(trimmedName)) {
    errors.name = "Name can contain letters only";
  } else if (trimmedName.length > 100) {
    errors.name = "Name must be 100 characters or fewer";
  }

  const ageRaw = String(values.age ?? "").trim();
  if (!ageRaw) {
    errors.age = "Age is required";
  } else if (!/^\d+$/.test(ageRaw)) {
    errors.age = "Age must be between 0 and 120";
  } else {
    const ageNum = Number(ageRaw);
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
      errors.age = "Age must be between 0 and 120";
    }
  }

  const choiceFields = [
    { key: "gender", label: "Gender", list: options?.genders, err: "Select a gender" },
    { key: "ward", label: "Ward", list: options?.wards, err: "Select a ward" },
    { key: "department", label: "Department", list: options?.departments, err: "Select a department" },
    { key: "doctor", label: "Doctor", list: options?.doctors, err: "Select a doctor" },
    { key: "status", label: "Status", list: options?.statuses, err: "Select a status" },
  ];

  for (const field of choiceFields) {
    const val = String(values[field.key] ?? "").trim();
    if (!val) {
      errors[field.key] = `${field.label} is required`;
    } else if (field.list?.length && !field.list.includes(val)) {
      errors[field.key] = field.err;
    }
  }

  const admissionDate = String(values.admission_date ?? "").trim();
  if (!admissionDate) {
    errors.admission_date = "Admission Date is required";
  } else if (!isValidIsoDate(admissionDate)) {
    errors.admission_date = "Enter a valid admission date (YYYY-MM-DD)";
  } else if (admissionDate > getIstToday()) {
    errors.admission_date = "Admission date cannot be a future date";
  }

  return errors;
}
