"use client";

import React, { useEffect } from "react";
import {
  AlertTriangle,
  Trash2,
  Globe,
  CheckCircle2,
  Info,
  X,
  RefreshCw,
  Upload,
} from "lucide-react";

export type ModalVariant =
  | "danger"
  | "warning"
  | "publish"
  | "info"
  | "success"
  | "image-warning";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void | Promise<void>;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ModalVariant;
  isLoading?: boolean;
}

const VARIANT_CONFIG: Record<
  ModalVariant,
  {
    icon: React.ElementType;
    headerBg: string;
    confirmBtnBg: string;
  }
> = {
  danger: {
    icon: Trash2,
    headerBg: "bg-rose-600",
    confirmBtnBg: "bg-rose-600 hover:bg-rose-700 text-white shadow-sm",
  },
  warning: {
    icon: AlertTriangle,
    headerBg: "bg-amber-500",
    confirmBtnBg: "bg-amber-500 hover:bg-amber-600 text-white shadow-sm",
  },
  "image-warning": {
    icon: Upload,
    headerBg: "bg-accent-500",
    confirmBtnBg: "bg-accent-500 hover:bg-accent-600 text-white shadow-sm",
  },
  publish: {
    icon: Globe,
    headerBg: "bg-accent-500",
    confirmBtnBg: "bg-accent-500 hover:bg-accent-600 text-white shadow-sm",
  },
  success: {
    icon: CheckCircle2,
    headerBg: "bg-emerald-600",
    confirmBtnBg: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm",
  },
  info: {
    icon: Info,
    headerBg: "bg-primary-900",
    confirmBtnBg: "bg-accent-500 hover:bg-accent-600 text-white shadow-sm",
  },
};

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "info",
  isLoading = false,
}: ConfirmModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const config = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.info;
  const IconComponent = config.icon;
  const isAlertOnly = !onConfirm;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden animate-in zoom-in-95 duration-150">

        {/* ── Colored Header Band ─────────────────────────────────── */}
        <div className={`${config.headerBg} px-5 py-4 flex items-center justify-between gap-3`}>
          {/* Icon + Title */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
              <IconComponent className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-sm font-extrabold tracking-tight text-white leading-snug">
              {title}
            </h3>
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            disabled={isLoading}
            className="h-7 w-7 rounded-lg bg-white/15 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            title="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* ── Body ────────────────────────────────────────────────── */}
        <div className="px-5 pt-4 pb-2">
          <p className="text-sm text-primary-700 leading-relaxed whitespace-pre-line">
            {message}
          </p>
        </div>

        {/* ── Action Buttons ───────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-4">
          {!isAlertOnly && (
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-bold text-primary-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            >
              {cancelText}
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              if (onConfirm) {
                await onConfirm();
              } else {
                onClose();
              }
            }}
            disabled={isLoading}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${config.confirmBtnBg}`}
          >
            {isLoading && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {isLoading
                ? "Processing..."
                : isAlertOnly
                ? "Got It"
                : confirmText}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

