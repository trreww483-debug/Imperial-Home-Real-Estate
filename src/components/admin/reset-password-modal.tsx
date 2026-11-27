"use client";

import { useState } from "react";
import { Lock, X, Eye, EyeOff, KeyRound, CheckCircle2 } from "lucide-react";
import { resetStaffPassword } from "@/app/actions/admin-staff";

interface ResetPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffId: string;
  staffName: string;
}

export function ResetPasswordModal({
  isOpen,
  onClose,
  staffId,
  staffName,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setNewPassword("");
    setConfirmPassword("");
    setErrorMsg("");
    setSuccess(false);
    setShowNew(false);
    setShowConfirm(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    const result = await resetStaffPassword(staffId, newPassword);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.error || "Failed to reset password.");
    } else {
      setSuccess(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="bg-accent-500 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-white" />
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight leading-none">
                Reset Password
              </h3>
              <p className="text-white/70 text-[11px] mt-0.5 truncate max-w-[180px]">
                {staffName}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            /* ── Success State ── */
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="h-14 w-14 rounded-full bg-accent-50 border-2 border-accent-200 flex items-center justify-center">
                <CheckCircle2 className="h-7 w-7 text-accent-500" />
              </div>
              <div>
                <p className="font-bold text-primary-900 text-sm">
                  Password Reset Successful
                </p>
                <p className="text-[11px] text-primary-500 mt-1">
                  {staffName}&apos;s password has been updated. Share the new
                  password with them securely.
                </p>
              </div>
              <button
                onClick={handleClose}
                className="w-full rounded-xl bg-accent-500 hover:bg-accent-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            /* ── Form State ── */
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-600 border border-rose-100">
                  {errorMsg}
                </div>
              )}

              {/* New Password */}
              <div>
                <label className="block text-[11px] font-bold text-primary-700 mb-1 uppercase tracking-wide">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-10 py-2 text-xs font-medium text-primary-900 focus:bg-white focus:ring-2 focus:ring-accent-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showNew ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[10px] text-primary-400">
                  Minimum 6 characters.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-[11px] font-bold text-primary-700 mb-1 uppercase tracking-wide">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className={`w-full rounded-xl border bg-neutral-50 pl-9 pr-10 py-2 text-xs font-medium text-primary-900 focus:bg-white focus:ring-2 outline-none transition-all ${
                      confirmPassword && confirmPassword !== newPassword
                        ? "border-rose-300 focus:ring-rose-400"
                        : "border-neutral-200 focus:ring-accent-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {confirmPassword && confirmPassword !== newPassword && (
                  <p className="mt-1 text-[10px] text-rose-500 font-semibold">
                    Passwords do not match.
                  </p>
                )}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-bold text-primary-700 hover:bg-neutral-50 rounded-xl border border-neutral-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-accent-500 hover:bg-accent-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all disabled:opacity-70 cursor-pointer inline-flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Resetting…
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-3.5 w-3.5" />
                      Reset Password
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
