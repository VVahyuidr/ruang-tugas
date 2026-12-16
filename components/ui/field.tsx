import { cloneElement, type ReactElement, type ReactNode } from "react";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
};

type FieldControlProps = {
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  id?: string;
};

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: FieldProps) {
  const describedBy =
    [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const control = cloneElement(children as ReactElement<FieldControlProps>, {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : undefined,
  });

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[0.8125rem] font-semibold text-ink"
      >
        {label}
        {optional ? (
          <span className="ml-2 font-normal text-muted">(opsional)</span>
        ) : null}
      </label>
      {control}
      {hint ? (
        <p id={`${id}-hint`} className="text-[0.8125rem] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-[0.8125rem] font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
