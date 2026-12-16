import StatusBadge from "../../components/StatusBadge.jsx";
import { formatDisplayDate } from "../../utils/date.js";

export default function PatientTable({
  patients,
  dischargingId,
  onEditClick,
  onDischargeClick,
  onDeleteClick,
}) {
  return (
    <div className="table-card">
      <table className="patients-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Age · Gender</th>
            <th>Ward</th>
            <th>Department</th>
            <th>Doctor</th>
            <th>Admitted on</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => {
            const isAdmitted = patient.status === "Admitted";
            const isDischarging = dischargingId === patient.id;

            return (
              <tr key={patient.id}>
                <td className="cell-name">{patient.name}</td>
                <td>
                  {patient.age} · {patient.gender}
                </td>
                <td>{patient.ward}</td>
                <td>{patient.department}</td>
                <td>{patient.doctor}</td>
                <td className="cell-nowrap">
                  {formatDisplayDate(patient.admission_date)}
                </td>
                <td>
                  <StatusBadge status={patient.status} />
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="action-link action-teal"
                      onClick={(e) => onEditClick(patient, e.currentTarget)}
                    >
                      Edit
                    </button>
                    {isAdmitted ? (
                      <button
                        type="button"
                        className="action-link action-teal"
                        disabled={isDischarging}
                        onClick={() => onDischargeClick(patient)}
                      >
                        {isDischarging ? "Discharging..." : "Discharge"}
                      </button>
                    ) : (
                      <span className="action-spacer" aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      className="action-link action-danger"
                      onClick={(e) => onDeleteClick(patient, e.currentTarget)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
