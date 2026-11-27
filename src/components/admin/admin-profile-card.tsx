"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { uploadProfileImage, removeProfileImage } from "@/app/actions/profile";
import { Camera, Trash2, Loader2, CheckCircle2, ShieldCheck, AlertCircle } from "lucide-react";

interface AdminProfileCardProps {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    role: string;
  } | null;
}

export function AdminProfileCard({ user }: AdminProfileCardProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentImage, setCurrentImage] = useState<string | null>(user?.image || null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const initial = (user?.name || "A").charAt(0).toUpperCase();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (JPEG, PNG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image file size must be less than 5MB.");
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const result = await uploadProfileImage(formData);
      setIsUploading(false);

      if (result.success && result.imageUrl) {
        setCurrentImage(result.imageUrl);
        setSuccessMessage("Profile photo updated successfully!");
        setTimeout(() => setSuccessMessage(null), 4000);
        router.refresh();
      } else {
        setErrorMessage(result.error || "Failed to upload image. Please try again.");
      }
    } catch {
      setIsUploading(false);
      setErrorMessage("An unexpected error occurred during upload.");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = async () => {
    if (!confirm("Are you sure you want to remove your profile photo?")) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsRemoving(true);

    try {
      const result = await removeProfileImage();
      setIsRemoving(false);

      if (result.success) {
        setCurrentImage(null);
        setSuccessMessage("Profile photo removed successfully.");
        setTimeout(() => setSuccessMessage(null), 4000);
        router.refresh();
      } else {
        setErrorMessage(result.error || "Failed to remove photo.");
      }
    } catch {
      setIsRemoving(false);
      setErrorMessage("An unexpected error occurred while removing photo.");
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        {/* Left: Avatar & Info */}
        <div className="flex items-center gap-5">
          {/* Avatar Container */}
          <div className="relative group shrink-0">
            <div className="h-20 w-20 rounded-2xl bg-accent-500 overflow-hidden relative shadow-md border-2 border-accent-100 flex items-center justify-center">
              {currentImage ? (
                <Image
                  src={currentImage}
                  alt={user?.name || "Administrator"}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white tracking-wider">
                  {initial}
                </span>
              )}
            </div>

            {/* Quick Upload Button on Avatar Hover */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isRemoving}
              className="absolute -bottom-1 -right-1 h-7 w-7 rounded-lg bg-accent-500 text-white flex items-center justify-center shadow-md hover:bg-accent-600 border-2 border-white transition-all cursor-pointer disabled:opacity-50"
              title="Upload new photo"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* User Details */}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-primary-900">
                {user?.name || "Administrator"}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent-50 text-accent-700 border border-accent-200">
                <ShieldCheck className="h-3 w-3" /> Super Admin
              </span>
            </div>
            <p className="text-xs text-primary-500 mt-0.5">{user?.email}</p>
            <p className="text-[11px] text-neutral-400 mt-1">
              Your photo appears in the admin portal topbar, sidebar footer, and reports.
            </p>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/jpg, image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isRemoving}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-accent-500 text-white hover:bg-accent-600 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                <span>{currentImage ? "Change Photo" : "Upload Photo"}</span>
              </>
            )}
          </button>

          {currentImage && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={isUploading || isRemoving}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
              title="Remove profile photo"
            >
              {isRemoving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Remove</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {successMessage && (
        <div className="mt-4 p-3 bg-accent-50 text-accent-800 rounded-xl border border-accent-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 text-accent-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mt-4 p-3 bg-rose-50 text-rose-800 rounded-xl border border-rose-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
