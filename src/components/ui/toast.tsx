// src/components/ui/toast.tsx
"use client";

import * as React from "react"
import { CheckCircle, XCircle, X, AlertTriangle } from 'lucide-react';

export interface Toast {
  id: string;
  title: string;
  description: string;
  variant: "default" | "destructive" | "success" | "warning";
}

export interface ToastContextValue {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

export const ToastContext = React.createContext<ToastContextValue | undefined>(undefined);

const variants = {
  default: {
    icon: null,
    className: "bg-white border-gray-200",
    titleColor: "text-gray-900",
    descriptionColor: "text-gray-600"
  },
  success: {
    icon: <CheckCircle className="h-5 w-5 text-green-500" />,
    className: "bg-green-50 border-green-200",
    titleColor: "text-green-800",
    descriptionColor: "text-green-700"
  },
  destructive: {
    icon: <XCircle className="h-5 w-5 text-red-500" />,
    className: "bg-red-50 border-red-200",
    titleColor: "text-red-800",
    descriptionColor: "text-red-700"
  },
  warning: {
    icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
    className: "bg-yellow-50 border-yellow-200",
    titleColor: "text-yellow-800",
    descriptionColor: "text-yellow-700"
  }
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const addToast = React.useCallback(
    ({ title, description, variant = "default" }: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).substr(2, 9);
      setToasts((prev) => [...prev, { id, title, description, variant }]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, 5000);
    },
    []
  );

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => {
          const variant = variants[toast.variant];
          return (
            <div
              key={toast.id}
              className={`
                ${variant.className}
                max-w-sm w-full shadow-lg rounded-lg pointer-events-auto
                border flex ring-1 ring-black ring-opacity-5
                transform transition-all duration-500 ease-in-out
                animate-enter
              `}
              role="alert"
            >
              <div className="flex-1 w-0 p-4">
                <div className="flex items-start">
                  {variant.icon && (
                    <div className="flex-shrink-0">
                      {variant.icon}
                    </div>
                  )}
                  <div className={`${variant.icon ? 'ml-3' : ''} w-full`}>
                    <p className={`text-sm font-medium ${variant.titleColor}`}>
                      {toast.title}
                    </p>
                    <p className={`mt-1 text-sm ${variant.descriptionColor}`}>
                      {toast.description}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex border-l border-gray-200">
                <button
                  onClick={() => removeToast(toast.id)}
                  className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-gray-600 hover:text-gray-500 focus:outline-none"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}