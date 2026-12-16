"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { buttonClass, type ButtonVariant } from "./button";

type DialogRender = (api: { close: () => void }) => ReactNode;

type DialogProps = {
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  triggerSize?: "small" | "medium";
  triggerAriaLabel?: string;
  title: string;
  description?: string;
  size?: "default" | "wide" | "nav";
  onOpen?: () => void;
  children: DialogRender;
};

export function Dialog({
  triggerLabel,
  triggerVariant = "secondary",
  triggerSize = "medium",
  triggerAriaLabel,
  title,
  description,
  size = "default",
  onOpen,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
      window.requestAnimationFrame(() => {
        dialog
          .querySelector<HTMLElement>(
            "input:not([type='hidden']), select, textarea, button[data-autofocus]",
          )
          ?.focus();
      });
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) {
      return;
    }

    const handleClose = () => setOpen(false);
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={buttonClass(triggerVariant, triggerSize)}
        onClick={() => {
          onOpen?.();
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-label={triggerAriaLabel}
      >
        {triggerLabel}
      </button>

      <dialog
        ref={dialogRef}
        className="dialog-panel"
        data-size={size === "default" ? undefined : size}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
      >
        <div className="dialog-body">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="section-title">
                {title}
              </h2>
              {description ? (
                <p
                  id={descriptionId}
                  className="mt-1 text-[0.8125rem] text-muted"
                >
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              className={buttonClass("quiet", "small")}
              onClick={() => setOpen(false)}
            >
              Tutup
            </button>
          </div>
          {open ? children({ close: () => setOpen(false) }) : null}
        </div>
      </dialog>
    </>
  );
}
