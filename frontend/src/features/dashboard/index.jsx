import Header from "../../components/Header.jsx";
import Toast from "../../components/Toast.jsx";
import DeletePatient from "../delete-patient/index.jsx";
import Filters from "../filters/index.jsx";
import PatientForm from "../patient-form/index.jsx";
import PatientList from "../patient-list/index.jsx";
import { useDashboard } from "./hook.js";

export default function Dashboard() {
  const { toastMessage, filters, list, form, deleteDialog } = useDashboard();

  return (
    <div className="app-shell">
      <Header onAddClick={(e) => form.openAdd(e.currentTarget)} />

      <main className="main-container">
        <Filters
          searchInput={filters.searchInput}
          onSearchChange={filters.onSearchChange}
          ward={filters.ward}
          onWardChange={filters.onWardChange}
          department={filters.department}
          onDepartmentChange={filters.onDepartmentChange}
          doctor={filters.doctor}
          onDoctorChange={filters.onDoctorChange}
          options={filters.options}
          onClearFilters={filters.onClearFilters}
        />

        {!list.loading && !list.error && (
          <p className="result-count">
            {list.total} {list.total === 1 ? "patient" : "patients"}
          </p>
        )}

        <PatientList
          patients={list.patients}
          total={list.total}
          page={list.page}
          pageSize={list.pageSize}
          loading={list.loading}
          error={list.error}
          hasActiveFilters={filters.hasActiveFilters}
          dischargingId={list.dischargingId}
          onRetry={list.reload}
          onClearFilters={filters.onClearFilters}
          onAddClick={(e) => form.openAdd(e.currentTarget)}
          onEditClick={form.openEdit}
          onDischargeClick={list.handleDischarge}
          onDeleteClick={deleteDialog.openDelete}
          onPageChange={list.setPage}
        />
      </main>

      <PatientForm
        isOpen={form.isOpen}
        isEdit={form.isEdit}
        values={form.values}
        errors={form.errors}
        formError={form.formError}
        submitting={form.submitting}
        maxDate={form.maxDate}
        options={filters.options}
        nameInputRef={form.nameInputRef}
        onClose={form.close}
        onChange={form.handleChange}
        onSubmit={form.handleSubmit}
      />

      <DeletePatient
        patient={deleteDialog.deletingPatient}
        submitting={deleteDialog.submitting}
        errorMessage={deleteDialog.errorMessage}
        cancelRef={deleteDialog.cancelRef}
        onClose={deleteDialog.close}
        onConfirm={deleteDialog.confirmDelete}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
