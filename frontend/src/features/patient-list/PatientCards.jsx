import StatusBadge from "../../components/StatusBadge.jsx";
import { formatDisplayDate } from "../../utils/date.js";

export default function PatientCards({
  patients,
  dischargingId,
  onEditClick,
  onDischargeClick,
  onDeleteClick,
}) {
  return (
    <div className="cards-grid">
      {patients.map((patient) => {
        const isAdmitted = patient.status === "Admitted";
        const isDischarging = dischargingId === patient.id;

        return (
          <article key={patient.id} className="patient-card">
            <div className="patient-card-header">
              <h2 className="patient-card-name">{patient.name}</h2>
              <StatusBadge status={patient.status} />
            </div>

            <dl className="patient-card-details">
              <div className="detail-row">
                <dt>Age · Gender</dt>
                <dd>
                  {patient.age} · {patient.gender}
                </dd>
              </div>
              <div className="detail-row">
                <dt>Ward</dt>
                <dd>{patient.ward}</dd>
              </div>
              <div className="detail-row">
                <dt>Department</dt>
                <dd>{patient.department}</dd>
              </div>
              <div className="detail-row">
                <dt>Doctor</dt>
                <dd>{patient.doctor}</dd>
              </div>
              <div className="detail-row">
                <dt>Admitted on</dt>
                <dd>{formatDisplayDate(patient.admission_date)}</dd>
              </div>
            </dl>

            <div className="card-actions">
              <button
                type="button"
                className="btn btn-card-action"
                onClick={(e) => onEditClick(patient, e.currentTarget)}
              >
                Edit
              </button>
              {isAdmitted && (
                <button
                  type="button"
                  className="btn btn-card-action"
                  disabled={isDischarging}
                  onClick={() => onDischargeClick(patient)}
                >
                  {isDischarging ? "Discharging..." : "Discharge"}
                </button>
              )}
              <button
                type="button"
                className="btn btn-card-action btn-card-danger"
                onClick={(e) => onDeleteClick(patient, e.currentTarget)}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
