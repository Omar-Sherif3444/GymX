import { useEffect, useRef, useState } from "react";

const ConfirmDialog = ({
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}) => {
  const dialogRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
      aria-labelledby="confirm-dialog-title"
    >
      <div className="modal-box border border-(--gym-line) bg-(--gym-card) text-(--gym-text)">
        <h3
          id="confirm-dialog-title"
          className="font-[Anton] text-2xl uppercase"
        >
          {title}
        </h3>
        <p className="mt-3 break-words text-sm text-(--gym-subtext)">
          {children}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md bg-red-500/10 p-3 text-sm text-red-500"
          >
            {error}
          </p>
        )}

        <div className="modal-action">
          <button
            type="button"
            onClick={() => dialogRef.current.close()}
            disabled={busy}
            className="h-11 rounded-md border border-(--gym-line) px-5 text-sm font-semibold hover:bg-(--gym-surface) disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="flex h-11 items-center gap-2 rounded-md bg-red-600 px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {busy && <span className="loading loading-spinner loading-xs" />}
            {confirmLabel}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button disabled={busy}>close</button>
      </form>
    </dialog>
  );
};

export default ConfirmDialog;
