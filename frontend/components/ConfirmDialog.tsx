import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  children?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  children,
  onConfirm,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  function handleClose() {
    const dialog = dialogRef.current;
    const result = dialog?.returnValue ?? "";
    if (dialog) {
      dialog.returnValue = "";
    }
    onClose();
    if (result === "confirm") {
      onConfirm();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <form method="dialog" className="confirm-dialog__form">
        <div className="confirm-dialog__head">
          <h1 id={titleId} className="confirm-dialog__title">
            {title}
          </h1>
          <p id={descId} className="confirm-dialog__message">
            {message}
          </p>
        </div>

        {children && <div className="confirm-dialog__detail">{children}</div>}

        <div className="confirm-dialog__actions">
          <button
            ref={(el) => {
              el?.setAttribute("autofocus", "");
            }}
            type="submit"
            value="cancel"
            className="btn"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            className={destructive ? "btn danger-solid" : "btn primary"}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
