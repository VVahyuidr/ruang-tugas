export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: "small" | "medium" = "medium",
  extra?: string,
) {
  return [
    "btn",
    `btn-${variant}`,
    size === "small" ? "btn-small" : "",
    extra ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}
