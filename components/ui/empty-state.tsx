import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
};

export function EmptyState({
  title,
  description,
  action,
  compact,
}: EmptyStateProps) {
  return (
    <div
      className={
        compact
          ? "px-1 py-6"
          : "panel flex flex-col items-start gap-3 px-5 py-10 sm:px-8"
      }
    >
      <h3 className="text-[1.0625rem] font-semibold text-ink">{title}</h3>
      <p className="max-w-prose text-sm text-muted">{description}</p>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
