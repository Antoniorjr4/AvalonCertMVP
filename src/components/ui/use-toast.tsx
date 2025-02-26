// src/components/ui/use-toast.tsx
"use client";

import * as React from "react"
import { Toast, ToastContext } from "./toast"

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  const toast = React.useCallback(
    ({ title, description, variant = "default" }: Omit<Toast, "id">) => {
      context.addToast({ title, description, variant });
    },
    [context]
  );

  return { toast };
}