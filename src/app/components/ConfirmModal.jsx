"use client";

export default function ConfirmModal({
  open,
  title = "Confirm Action",
  message = "Are you sure?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  danger = false,
}) {
  if (!open) return null;

  return (
    <div className="overlay">
      <div className="modal">
        <h3>{title}</h3>
        <p>{message}</p>

        <div className="actions">
          <button className="cancel" onClick={onCancel}>
            {cancelText}
          </button>

          <button
            className={`confirm ${danger ? "danger" : ""}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>

      <style jsx>{`
        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.15s ease;
        }

        .modal {
          background: var(--bg-secondary);
          border-radius: 16px;
          padding: 1.75rem;
          width: 100%;
          max-width: 400px;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0,0,0,0.15);
          border: 1px solid var(--border-color);
          animation: scaleIn 0.18s ease;
        }

        h3 {
          margin: 0 0 0.5rem 0;
          color: var(--brand);
          font-size: 1.35rem;
        }

        p {
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
        }

        .actions {
          display: flex;
          justify-content: center;
          gap: 0.75rem;
        }

        button {
          border: none;
          border-radius: 10px;
          padding: 0.6rem 1.1rem;
          font-weight: 700;
          cursor: pointer;
        }

        .cancel {
          background: #c1bebe;
        }

        .confirm {
          background: var(--brand);
          color: white;
        }

        .confirm.danger {
          background: #dc2626;
        }

        @keyframes fadeIn {
          from { opacity: 0 }
          to { opacity: 1 }
        }

        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0 }
          to { transform: scale(1); opacity: 1 }
        }
      `}</style>
    </div>
  );
}
