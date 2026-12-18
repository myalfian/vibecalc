"use client";

import React from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { snappySpring, toastSlide } from "@/lib/motion";

export interface ToastItem {
  id: string;
  message: string;
  tone?: "success" | "info";
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 md:bottom-5"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            variants={toastSlide}
            initial="initial"
            animate="animate"
            exit="exit"
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-vc-border bg-vc-surface px-3.5 py-2.5 text-xs font-medium text-vc-text shadow-lg"
          >
            {toast.tone === "info" ? (
              <Info className="h-4 w-4 shrink-0 text-vc-cyan" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-vc-emerald" />
            )}
            <span>{toast.message}</span>
            <motion.button
              type="button"
              onClick={() => onDismiss(toast.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={snappySpring}
              className="ml-1 rounded p-0.5 text-vc-muted hover:bg-vc-bg hover:text-vc-text"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
