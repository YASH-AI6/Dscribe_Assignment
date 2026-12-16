export default function StatusBadge({ status }) {
  const isAdmitted = status === "Admitted";
  return (
    <span
      className={`status-badge ${
        isAdmitted ? "status-admitted" : "status-discharged"
      }`}
    >
      {status}
    </span>
  );
}
