import EmptyState from "../../components/EmptyState.jsx";
import Pagination from "./Pagination.jsx";
import PatientCards from "./PatientCards.jsx";
import PatientTable from "./PatientTable.jsx";

export default function PatientList({
  patients,
  total,
  page,
  pageSize,
  loading,
  error,
  hasActiveFilters,
  dischargingId,
  onRetry,
  onClearFilters,
  onAddClick,
  onEditClick,
  onDischargeClick,
  onDeleteClick,
  onPageChange,
}) {
  if (loading || error || patients.length === 0) {
    return (
      <EmptyState
        loading={loading}
        error={error}
        hasActiveFilters={hasActiveFilters}
        onRetry={onRetry}
        onClearFilters={onClearFilters}
        onAddClick={onAddClick}
      />
    );
  }

  return (
    <>
      <PatientTable
        patients={patients}
        dischargingId={dischargingId}
        onEditClick={onEditClick}
        onDischargeClick={onDischargeClick}
        onDeleteClick={onDeleteClick}
      />
      <PatientCards
        patients={patients}
        dischargingId={dischargingId}
        onEditClick={onEditClick}
        onDischargeClick={onDischargeClick}
        onDeleteClick={onDeleteClick}
      />
      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </>
  );
}
