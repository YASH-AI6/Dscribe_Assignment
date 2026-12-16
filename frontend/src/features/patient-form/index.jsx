import Dialog from "../../components/Dialog.jsx";

const SELECT_FIELDS = [
  { key: "gender", id: "patient-gender", label: "Gender", placeholder: "Select gender", optionKey: "genders" },
  { key: "ward", id: "patient-ward", label: "Ward", placeholder: "Select ward", optionKey: "wards" },
  { key: "department", id: "patient-department", label: "Department", placeholder: "Select department", optionKey: "departments" },
  { key: "doctor", id: "patient-doctor", label: "Doctor", placeholder: "Select doctor", optionKey: "doctors" },
];

export default function PatientForm({
  isOpen,
  isEdit,
  values,
  errors,
  formError,
  submitting,
  maxDate,
  options,
  nameInputRef,
  onClose,
  onChange,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <Dialog
      title={isEdit ? "Edit patient" : "Add patient"}
      titleId="patient-form-title"
      dialogClassName="modal-form"
      disabled={submitting}
      onClose={onClose}
    >
      {formError && (
        <div className="form-alert" role="alert">
          {formError}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <div className="form-grid">
          <div className="field-group">
            <label htmlFor="patient-name" className="field-label">Name</label>
            <input
              ref={nameInputRef}
              id="patient-name"
              name="name"
              type="text"
              className={`control ${errors.name ? "control-error" : ""}`}
              value={values.name}
              onChange={(e) => onChange("name", e.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "err-name" : undefined}
            />
            {errors.name && <p id="err-name" className="field-error">{errors.name}</p>}
          </div>

          <div className="field-group">
            <label htmlFor="patient-age" className="field-label">Age</label>
            <input
              id="patient-age"
              name="age"
              type="text"
              inputMode="numeric"
              className={`control ${errors.age ? "control-error" : ""}`}
              value={values.age}
              onChange={(e) => onChange("age", e.target.value)}
              aria-invalid={Boolean(errors.age)}
              aria-describedby={errors.age ? "err-age" : undefined}
            />
            {errors.age && <p id="err-age" className="field-error">{errors.age}</p>}
          </div>

          {SELECT_FIELDS.map((f) => (
            <div key={f.key} className="field-group">
              <label htmlFor={f.id} className="field-label">{f.label}</label>
              <select
                id={f.id}
                name={f.key}
                className={`control ${!values[f.key] ? "control-placeholder" : ""} ${errors[f.key] ? "control-error" : ""}`}
                value={values[f.key]}
                onChange={(e) => onChange(f.key, e.target.value)}
                aria-invalid={Boolean(errors[f.key])}
                aria-describedby={errors[f.key] ? `err-${f.key}` : undefined}
              >
                <option value="">{f.placeholder}</option>
                {options[f.optionKey].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              {errors[f.key] && <p id={`err-${f.key}`} className="field-error">{errors[f.key]}</p>}
            </div>
          ))}

          <div className="field-group">
            <label htmlFor="patient-admission-date" className="field-label">Admission Date</label>
            <input
              id="patient-admission-date"
              name="admission_date"
              type="date"
              max={maxDate}
              className={`control ${!values.admission_date ? "control-placeholder" : ""} ${errors.admission_date ? "control-error" : ""}`}
              value={values.admission_date}
              onChange={(e) => onChange("admission_date", e.target.value)}
              aria-invalid={Boolean(errors.admission_date)}
              aria-describedby={errors.admission_date ? "err-admission-date" : undefined}
            />
            {errors.admission_date && <p id="err-admission-date" className="field-error">{errors.admission_date}</p>}
          </div>

          <div className="field-group">
            <label htmlFor="patient-status" className="field-label">Status</label>
            <select
              id="patient-status"
              name="status"
              className={`control ${errors.status ? "control-error" : ""}`}
              value={values.status}
              onChange={(e) => onChange("status", e.target.value)}
              aria-invalid={Boolean(errors.status)}
              aria-describedby={errors.status ? "err-status" : undefined}
            >
              {options.statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {errors.status && <p id="err-status" className="field-error">{errors.status}</p>}
          </div>
        </div>

        <div className="modal-actions form-modal-actions">
          <button type="button" className="btn btn-secondary" disabled={submitting} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`btn ${submitting ? "btn-saving" : "btn-primary"}`} disabled={submitting}>
            {submitting ? "Saving..." : isEdit ? "Save changes" : "Save patient"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
