"use client";

import { useEffect, useRef, useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { Nav } from "@/components/nav";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import type { SessionUser } from "@/lib/auth";

export function MobileNav({ user }: { user: SessionUser }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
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
        className={buttonClass("secondary", "small")}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        Menu
      </button>

      <dialog
        ref={dialogRef}
        className="dialog-panel"
        data-size="nav"
        aria-labelledby="mobile-nav-title"
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
      >
        <div className="flex min-h-[70dvh] flex-col p-5">
          <div className="mb-6 flex items-center justify-between gap-4">
            <p
              id="mobile-nav-title"
              className="font-display text-[1.25rem] font-medium tracking-tight"
            >
              RuangTugas
            </p>
            <button
              type="button"
              className={buttonClass("quiet", "small")}
              onClick={() => setOpen(false)}
            >
              Tutup
            </button>
          </div>

          <nav aria-label="Navigasi utama">
            <Nav onNavigate={() => setOpen(false)} />
          </nav>

          <div className="mt-auto border-t border-line pt-4">
            <p className="truncate text-sm font-semibold">
              {user.profile.display_name}
            </p>
            {user.email ? (
              <p className="truncate text-[0.8125rem] text-muted">{user.email}</p>
            ) : null}
            <form action={signOutAction} className="mt-3">
              <SubmitButton
                variant="secondary"
                size="small"
                pendingLabel="Keluar..."
              >
                Keluar
              </SubmitButton>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}
