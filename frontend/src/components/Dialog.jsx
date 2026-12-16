import { useEffect } from "react";

export default function Dialog({
  title,
  titleId,
  dialogClassName = "",
  disabled = false,
  onClose,
  children,
}) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && !disabled) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, disabled]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !disabled) {
          onClose();
        }
      }}
    >
      <div
        className={`modal-dialog ${dialogClassName}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className="modal-title">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
