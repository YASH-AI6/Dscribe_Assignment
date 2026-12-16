import Dialog from "../../components/Dialog.jsx";

export default function DeletePatient({
  patient,
  submitting,
  errorMessage,
  cancelRef,
  onClose,
  onConfirm,
}) {
  if (!patient) return null;

  return (
    <Dialog
      title="Delete patient?"
      titleId="delete-dialog-title"
      dialogClassName="modal-delete"
      disabled={submitting}
      onClose={onClose}
    >
      <p className="delete-body">
        {patient.name} will be removed from the patient list.
      </p>

      {errorMessage && (
        <div className="form-alert" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="modal-actions">
        <button
          ref={cancelRef}
          type="button"
          className="btn btn-secondary"
          disabled={submitting}
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={submitting}
          onClick={onConfirm}
        >
          {submitting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Dialog>
  );
}
