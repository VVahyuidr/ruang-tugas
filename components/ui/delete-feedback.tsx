"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { useToast } from "@/components/ui/toast";
import { initialActionResult, type ActionResult } from "@/lib/form-state";

type DeleteAction = (
  previousState: ActionResult,
  formData: FormData,
) => Promise<ActionResult>;

type DeleteState = {
  targetId: string | null;
  result: ActionResult;
};

type DeleteEvent =
  | { type: "result"; targetId: string; result: ActionResult }
  | { type: "clear"; targetId: string };

type DeleteFeedbackValue = {
  deleteAction: (id: string, formData: FormData) => Promise<ActionResult>;
  errorFor: (id: string) => string | null;
  clearError: (id: string) => void;
};

const DeleteFeedbackContext = createContext<DeleteFeedbackValue | null>(null);

function deleteFeedbackReducer(
  state: DeleteState,
  event: DeleteEvent,
): DeleteState {
  if (event.type === "result") {
    return { targetId: event.targetId, result: event.result };
  }

  if (state.targetId === event.targetId) {
    return { targetId: null, result: initialActionResult };
  }

  return state;
}

// Provider stays mounted through revalidation, so delete toasts survive row/card removal.
export function DeleteFeedbackProvider({
  action,
  successFallback,
  errorFallback,
  children,
}: {
  action: DeleteAction;
  successFallback: string;
  errorFallback: string;
  children: ReactNode;
}) {
  const { showToast } = useToast();
  const [state, dispatch] = useReducer(deleteFeedbackReducer, {
    targetId: null,
    result: initialActionResult,
  });

  useEffect(() => {
    if (state.result.status === "success") {
      showToast(state.result.message ?? successFallback);
    } else if (state.result.status === "error") {
      showToast(state.result.message ?? errorFallback, "error");
    }
  }, [state, showToast, successFallback, errorFallback]);

  const deleteAction = useCallback(
    async (id: string, formData: FormData) => {
      let result: ActionResult;

      try {
        result = await action(initialActionResult, formData);
      } catch {
        // Jaringan putus atau sesi kedaluwarsa bisa membuat action gagal tanpa hasil.
        result = { status: "error", message: errorFallback };
      }

      dispatch({ type: "result", targetId: id, result });
      return result;
    },
    [action, errorFallback],
  );

  const clearError = useCallback((id: string) => {
    dispatch({ type: "clear", targetId: id });
  }, []);

  const errorFor = useCallback(
    (id: string) => {
      if (state.targetId !== id || state.result.status !== "error") {
        return null;
      }
      return state.result.message ?? errorFallback;
    },
    [state, errorFallback],
  );

  const value = useMemo(
    () => ({ deleteAction, errorFor, clearError }),
    [deleteAction, errorFor, clearError],
  );

  return (
    <DeleteFeedbackContext.Provider value={value}>
      {children}
    </DeleteFeedbackContext.Provider>
  );
}

export function useDeleteFeedback() {
  const context = useContext(DeleteFeedbackContext);
  if (!context) {
    throw new Error(
      "useDeleteFeedback harus dipakai di dalam DeleteFeedbackProvider.",
    );
  }
  return context;
}
