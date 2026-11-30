"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, X } from "lucide-react";

type ToastTone = "success" | "error";

type ToastItem = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastContextValue = {
  success: (message: string) => void;
  error: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let toastId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone) => {
      const id = toastId++;
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => remove(id), 3800);
    },
    [remove],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      success: (message) => push(message, "success"),
      error: (message) => push(message, "error"),
    }),
    [push],
  );

  const toastUi =
    mounted &&
    createPortal(
      <div className="pointer-events-none fixed top-4 right-4 z-[9999] flex w-[min(380px,calc(100%-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-3.5 py-3 shadow-[0_12px_28px_rgba(13,58,77,0.18)] ${
              toast.tone === "success"
                ? "border-[#b7e4df] bg-white text-brand-deep"
                : "border-red-200 bg-white text-red-600"
            }`}
            role="status"
          >
            {toast.tone === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            ) : (
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                !
              </span>
            )}
            <p className="flex-1 text-sm font-semibold">{toast.message}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => remove(toast.id)}
              className="rounded-md p-0.5 text-muted hover:text-brand-deep"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>,
      document.body,
    );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toastUi}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
