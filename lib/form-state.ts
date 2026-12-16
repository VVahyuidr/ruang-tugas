export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

export type ActionResult = {
  status: "idle" | "success" | "error";
  message?: string;
};

export const initialActionResult: ActionResult = { status: "idle" };
