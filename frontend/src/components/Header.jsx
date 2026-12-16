export default function Header({ onAddClick }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <h1 className="page-title">Patient Admissions</h1>
        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          + Add patient
        </button>
      </div>
    </header>
  );
}
