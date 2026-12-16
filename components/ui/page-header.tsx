import type { ReactNode } from "react";

type PageHeaderProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({
  index,
  label,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 flex items-center gap-2">
          <span className="index-numeral">{index}</span>
          <span className="text-[0.75rem] font-medium text-muted">{label}</span>
        </p>
        <h1 className="display-title">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
