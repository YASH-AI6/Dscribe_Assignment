export default function Filters({
  searchInput,
  onSearchChange,
  ward,
  onWardChange,
  department,
  onDepartmentChange,
  doctor,
  onDoctorChange,
  options,
  onClearFilters,
}) {
  return (
    <section className="toolbar" aria-label="Search and filter patients">
      <div className="toolbar-grid">
        <div className="field-group toolbar-search">
          <label htmlFor="search-name" className="field-label">
            Search by name
          </label>
          <input
            id="search-name"
            type="text"
            className="control"
            placeholder="Type a patient name"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="filter-ward" className="field-label">
            Ward
          </label>
          <select
            id="filter-ward"
            className="control"
            value={ward}
            onChange={(e) => onWardChange(e.target.value)}
          >
            <option value="">All wards</option>
            {options.wards.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="filter-department" className="field-label">
            Department
          </label>
          <select
            id="filter-department"
            className="control"
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
          >
            <option value="">All departments</option>
            {options.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="filter-doctor" className="field-label">
            Doctor
          </label>
          <select
            id="filter-doctor"
            className="control"
            value={doctor}
            onChange={(e) => onDoctorChange(e.target.value)}
          >
            <option value="">All doctors</option>
            {options.doctors.map((doc) => (
              <option key={doc} value={doc}>
                {doc}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-clear">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClearFilters}
          >
            Clear filters
          </button>
        </div>
      </div>
    </section>
  );
}
