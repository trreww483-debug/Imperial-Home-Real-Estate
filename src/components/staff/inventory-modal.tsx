"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  Upload,
  Trash2,
  Building2,
  MapPin,
  Coins,
  Layers,
  Camera,
  FileText,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Bed,
  Bath,
  Phone,
  FileSpreadsheet,
  Lock,
  Hash,
  Signpost,
  Flame,
  Info,
  Globe,
} from "lucide-react";
import {
  createStaffInventory,
  updateStaffInventory,
} from "@/app/actions/staff-inventory";
import { InventoryRow } from "./inventory-table";
import { ISLAMABAD_SECTORS } from "@/config/locations";

/** Compress an image File to JPEG at given quality, max 1600px wide (optimized for mobile memory & Vercel). */
async function compressImage(file: File, quality = 0.78): Promise<File> {
  // If file is already tiny (< 250KB) and JPEG/PNG, no need to re-encode
  if (file.size < 250 * 1024 && (file.type === "image/jpeg" || file.type === "image/webp")) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new (window as any).Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const MAX = 1600;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        const ratio = Math.min(MAX / width, MAX / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return resolve(file);
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          const name = file.name.replace(/\.[^.]+$/, ".jpg");
          resolve(new File([blob], name, { type: "image/jpeg" }));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function formatPKRWords(amount: number): string {
  if (!amount || isNaN(amount) || amount <= 0) return "";
  if (amount >= 10000000) {
    const crore = amount / 10000000;
    return `${crore.toFixed(crore % 1 === 0 ? 0 : 2)} Crore`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `${lakh.toFixed(lakh % 1 === 0 ? 0 : 2)} Lakh`;
  }
  if (amount >= 1000) {
    const thousand = amount / 1000;
    return `${thousand.toFixed(thousand % 1 === 0 ? 0 : 2)} Thousand`;
  }
  return `${amount.toLocaleString("en-PK")}`;
}

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory?: InventoryRow | null;
  initialTab?: "main" | "more";
  onSuccess?: (item: InventoryRow, isEdit: boolean) => void;
}

export function InventoryModal({
  isOpen,
  onClose,
  inventory,
  initialTab = "main",
  onSuccess,
}: InventoryModalProps) {
  const isEdit = !!inventory?.id;
  const [activeTab, setActiveTab] = useState<"main" | "more">(initialTab);
  const [images, setImages] = useState<string[]>(inventory?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [priceInput, setPriceInput] = useState<string>(
    inventory?.price ? String(inventory.price) : ""
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state whenever the modal opens or the inventory prop changes
  useEffect(() => {
    setActiveTab(initialTab);
    setImages(inventory?.images ?? []);
    setPriceInput(inventory?.price ? String(inventory.price) : "");
    setErrorMsg("");
  }, [inventory?.id, isOpen, initialTab]);

  if (!isOpen) return null;

  const MAX_IMAGES = 20;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setErrorMsg(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }

    const toUpload = files.slice(0, remaining);
    if (files.length > remaining) {
      setErrorMsg(
        `Only ${remaining} more image(s) can be added (max ${MAX_IMAGES}). Extra files were skipped.`
      );
    }

    setUploading(true);
    setUploadProgress(`Processing ${toUpload.length} image(s)...`);
    const errors: string[] = [];

    try {
      // Process and upload sequentially to prevent iOS mobile memory crashes and socket saturation
      for (let i = 0; i < toUpload.length; i++) {
        const rawFile = toUpload[i];
        setUploadProgress(`Uploading ${i + 1} of ${toUpload.length}...`);

        try {
          const compressed = await compressImage(rawFile, 0.78);
          const fd = new FormData();
          fd.append("file", compressed);

          let uploadedUrl: string | null = null;
          let attemptError: string | null = null;

          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await fetch("/api/upload", { method: "POST", body: fd });
              if (!res.ok) {
                const text = await res.text();
                let msg = `Server Error (${res.status})`;
                try {
                  const parsed = JSON.parse(text);
                  msg = parsed.error || msg;
                } catch {
                  if (res.status === 413) msg = "Image exceeds server limit (4.5MB)";
                }
                attemptError = msg;
                if (res.status === 413 || res.status === 401 || res.status === 400) break;
              } else {
                const json = await res.json();
                if (json.url) {
                  uploadedUrl = json.url;
                  attemptError = null;
                  break;
                } else {
                  attemptError = json.error || "Upload failed";
                }
              }
            } catch {
              attemptError = "Network error";
              if (attempt === 0) {
                await new Promise((r) => setTimeout(r, 800));
              }
            }
          }

          if (uploadedUrl) {
            setImages((prev) => [...prev, uploadedUrl]);
          } else {
            errors.push(`[${rawFile.name}] ${attemptError}`);
          }
        } catch {
          errors.push(`[${rawFile.name}] Processing failed`);
        }
      }

      if (errors.length > 0) setErrorMsg(errors.join("  |  "));
      else setErrorMsg("");
    } finally {
      setUploading(false);
      setUploadProgress("");
      e.target.value = "";
    }
  };

  const removeImage = (url: string) =>
    setImages((prev) => prev.filter((i) => i !== url));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    const fd = new FormData(e.currentTarget);
    fd.set("images", JSON.stringify(images));

    try {
      let result;
      if (isEdit && inventory) {
        result = await updateStaffInventory(inventory.id, fd);
      } else {
        result = await createStaffInventory(fd);
      }

      if (!result.success) {
        setErrorMsg(result.error || "An error occurred.");
        setIsSubmitting(false);
      } else {
        if (onSuccess && result.item) {
          onSuccess(result.item as InventoryRow, isEdit);
        }
        onClose();
      }
    } catch (err: any) {
      setErrorMsg("An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs font-medium text-primary-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all";
  const labelClass =
    "block text-[11px] font-bold text-primary-700 mb-1.5 uppercase tracking-wide";

  const numericPrice = parseFloat(priceInput);
  const formattedWords = formatPKRWords(numericPrice);

  return (
    <div className="fixed inset-0 z-50 flex items-center sm:items-start justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl my-auto sm:my-6 animate-in fade-in zoom-in duration-200 overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh]">
        {/* ── Executive Modal Header ──────────────────────────────────────── */}
        <div className="bg-accent-500 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between text-white shrink-0 shadow-sm">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
              <FileSpreadsheet className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                {isEdit ? "Edit Inventory Record" : "Add New Inventory Record"}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-accent-100 mt-0.5 line-clamp-1 sm:line-clamp-none">
                {isEdit
                  ? "Update inventory columns, private contact, and specifications."
                  : "Quickly record inventory matching your 16 table columns."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ── Tabs Bar ────────────────────────────────────────────────────── */}
        <div className="flex border-b border-neutral-200 bg-neutral-50 px-3 sm:px-6 pt-2 sm:pt-3 gap-1 sm:gap-2 shrink-0 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab("main")}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:pb-3 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "main"
                ? "border-accent-500 text-accent-700 font-extrabold bg-white rounded-t-xl -mb-[1px] pt-1.5 shadow-xs"
                : "border-transparent text-primary-500 hover:text-primary-800"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>1. Table Columns</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("more")}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:pb-3 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "more"
                ? "border-accent-500 text-accent-700 font-extrabold bg-white rounded-t-xl -mb-[1px] pt-1.5 shadow-xs"
                : "border-transparent text-primary-500 hover:text-primary-800"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500" />
            <span>2. More / Public Specs</span>
            <span
              className={`ml-1 text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-bold ${
                images.length > 0
                  ? "bg-accent-100 text-accent-700"
                  : "bg-neutral-200 text-neutral-600"
              }`}
            >
              {images.length > 0 ? `${images.length} Photos` : "Optional"}
            </span>
          </button>
        </div>

        {/* ── Scrollable Form Area ────────────────────────────────────────── */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto flex-1"
        >
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3 sm:p-3.5 text-xs font-semibold text-rose-700 border border-rose-200 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ═════════════════════════════════════════════════════════════════ */}
          {/* TAB 1: MAIN INVENTORY FIELDS (MATCHING 16 COLUMNS)                */}
          {/* ═════════════════════════════════════════════════════════════════ */}
          <div className={activeTab === "main" ? "space-y-5" : "hidden"}>
            {/* ── Section 1: Classification & Urgency ──────────────────────── */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                <Building2 className="h-4 w-4 text-accent-500" />
                <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                  Classification &amp; Purpose
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {/* Property Type (Column 6) */}
                <div>
                  <label className={labelClass}>Property Type *</label>
                  <select
                    name="category"
                    required
                    defaultValue={
                      inventory?.category ?? inventory?.propertyType ?? "HOUSE"
                    }
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="HOUSE">House / Villa</option>
                    <option value="UPPER_PORTION">Upper Portion</option>
                    <option value="LOWER_PORTION">Lower Portion</option>
                    <option value="APARTMENT">Apartment / Flat</option>
                    <option value="PLOT">Residential Plot</option>
                    <option value="COMMERCIAL">Commercial Plot</option>
                    <option value="SHOP">Shop / Retail</option>
                    <option value="FARMHOUSE">Farmhouse</option>
                    <option value="VILLA">Luxury Villa</option>
                    <option value="BUILDING">Full Commercial Building</option>
                  </select>
                </div>

                {/* Purpose (Column 7) */}
                <div>
                  <label className={labelClass}>Purpose *</label>
                  <select
                    name="type"
                    required
                    defaultValue={
                      inventory?.type ?? inventory?.purpose ?? "SALE"
                    }
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="SALE">For Sale</option>
                    <option value="RENT">For Rent</option>
                    <option value="INVESTMENT">Investment</option>
                  </select>
                </div>

                {/* Status (Column 13) */}
                <div>
                  <label className={labelClass}>Status *</label>
                  <select
                    name="status"
                    defaultValue={inventory?.status ?? "AVAILABLE"}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="SOLD">Sold</option>
                    <option value="RENTED">Rented</option>
                    <option value="RESERVED">Reserved</option>
                  </select>
                </div>

                {/* Hot / Superhot (Column 14) */}
                <div>
                  <label className={labelClass}>Hot / Super Hot</label>
                  <select
                    name="label"
                    defaultValue={inventory?.label ?? "NONE"}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="NONE">Standard</option>
                    <option value="HOT">🔥 Hot Deal</option>
                    <option value="SUPER_HOT">🚀 Super Hot</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ── Section 2: Sector, Sub-sector/Block, Street & No ───────────── */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                <MapPin className="h-4 w-4 text-accent-500" />
                <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                  Location &amp; Address Fields (Islamabad Sectors)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* Sector (F-6, F-7, F-8, F-10, F-11) */}
                <div>
                  <label className={labelClass}>Islamabad Sector *</label>
                  <select
                    name="sector"
                    defaultValue={inventory?.sector ?? "F-7"}
                    className={`${inputClass} cursor-pointer font-bold text-accent-700 bg-accent-50/50 border-accent-200`}
                  >
                    {ISLAMABAD_SECTORS.map((s) => (
                      <option key={s} value={s}>
                        Sector {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub-Sector / Block */}
                <div>
                  <label className={labelClass}>Sub-Sector / Block</label>
                  <div className="relative">
                    <Signpost className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                    <input
                      name="block"
                      defaultValue={(inventory as any)?.block ?? ""}
                      placeholder="e.g. F-7/2 or Block B"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                {/* Society / Area */}
                <div>
                  <label className={labelClass}>City / Region</label>
                  <input
                    name="society"
                    defaultValue={inventory?.society ?? "Islamabad"}
                    className={`${inputClass} bg-neutral-100 font-semibold`}
                    readOnly
                  />
                  <input type="hidden" name="phase" value="" />
                </div>
              </div>

              {/* Separate Street# and NO# fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {/* Street# (Column 9) */}
                <div>
                  <label className={labelClass}>Street# (Text Field)</label>
                  <div className="relative">
                    <Signpost className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                    <input
                      name="street"
                      defaultValue={inventory?.street ?? inventory?.address ?? ""}
                      placeholder="e.g. Street 14"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                {/* NO# (Column 10) */}
                <div>
                  <label className={labelClass}>NO# (Plot / House / Unit No)</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                    <input
                      name="number"
                      defaultValue={inventory?.number ?? inventory?.plotNo ?? ""}
                      placeholder="e.g. 25-A or Plot 104"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Section 3: Size & Price ──────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                <Coins className="h-4 w-4 text-accent-500" />
                <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                  Dimensions &amp; Price
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Size + Size Unit (Column 8) */}
                <div>
                  <label className={labelClass}>Size + Size Unit *</label>
                  <div className="flex gap-1.5">
                    <input
                      name="area"
                      type="number"
                      min="0"
                      step="any"
                      required
                      defaultValue={
                        inventory?.area ??
                        (inventory?.size ? parseFloat(inventory.size) : "")
                      }
                      className={`${inputClass} flex-1`}
                      placeholder="e.g. 5"
                    />
                    <select
                      name="areaUnit"
                      defaultValue={
                        inventory?.areaUnit ?? inventory?.sizeUnit ?? "MARLA"
                      }
                      className="w-28 rounded-xl border border-neutral-200 bg-neutral-50 px-2 py-2.5 text-xs font-bold text-primary-900 focus:bg-white focus:ring-2 focus:ring-accent-500 outline-none cursor-pointer"
                    >
                      <option value="MARLA">Marla</option>
                      <option value="KANAL">Kanal</option>
                      <option value="SQYD">Sq. Yard</option>
                      <option value="SQFT">Sqft</option>
                    </select>
                  </div>
                </div>

                {/* Price (PKR) (Column 12) */}
                <div>
                  <label className={labelClass}>Price (PKR) *</label>
                  <input
                    name="price"
                    type="number"
                    required
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="e.g. 25000000"
                    className={inputClass}
                  />

                  {/* Real-time formatted helper */}
                  {formattedWords && (
                    <div className="mt-2 flex items-center gap-2 text-xs font-bold text-accent-700 bg-accent-50/80 px-3 py-1.5 rounded-lg border border-accent-200">
                      <Sparkles className="h-3.5 w-3.5 text-accent-500 shrink-0" />
                      <span>
                        Rs {numericPrice.toLocaleString("en-PK")} PKR{" "}
                        <span className="text-primary-500 font-normal">
                          ({formattedWords})
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Section 4: Detail, Contact & Comments ────────────────────── */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                <FileText className="h-4 w-4 text-accent-500" />
                <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                  Detail, Contact &amp; Comments
                </h3>
              </div>

              {/* Detail (Column 11) */}
              <div>
                <label className={labelClass}>Detail / Property Description</label>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={
                    inventory?.description ?? inventory?.detail ?? ""
                  }
                  className={`${inputClass} resize-none`}
                  placeholder="Key specs, condition, features, elevation, builder notes..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Contact (Private) (Column 15) */}
                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3 w-3 text-accent-600" /> Contact (Private)
                    </span>
                  </label>
                  <input
                    name="contact"
                    defaultValue={inventory?.contact ?? ""}
                    placeholder="e.g. 0300-1234567"
                    className={inputClass}
                  />
                  <p className="text-[10px] text-primary-400 mt-1">
                    Private direct owner or dealer phone number (confidential).
                  </p>
                </div>

                {/* Comments (Column 16) */}
                <div>
                  <label className={labelClass}>
                    Comments / Private Dealer Remarks
                  </label>
                  <input
                    name="comment"
                    defaultValue={inventory?.comment ?? ""}
                    className={inputClass}
                    placeholder="Private commission, seller flex notes..."
                  />
                  <p className="text-[10px] text-primary-400 mt-1">
                    Confidential internal deal notes.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════════ */}
          {/* TAB 2: MORE / PUBLIC SPECS & PHOTOS (OPTIONAL FOR INVENTORY)      */}
          {/* ═════════════════════════════════════════════════════════════════ */}
          <div className={activeTab === "more" ? "space-y-5" : "hidden"}>
            {/* Informational Callout */}
            <div className="bg-accent-50/80 border border-accent-200 rounded-2xl p-4 text-xs text-accent-900 flex items-start gap-3 shadow-xs">
              <Info className="h-5 w-5 text-accent-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-accent-800">
                  Optional for Inventory · Required for Public Website Publishing
                </p>
                <p className="text-[11px] text-accent-700 mt-0.5">
                  These fields are optional when saving internal inventory, but <strong>Title, City, and Photos</strong> are required when publishing this deal to the public properties catalog.
                </p>
              </div>
            </div>

            {/* Listing Title — Required for Publish */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                <Globe className="h-4 w-4 text-accent-500" />
                <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                  Listing Title
                </h3>
                <span className="ml-auto text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  Required to Publish
                </span>
              </div>
              <div>
                <label className={labelClass}>
                  Listing Title / Headline
                </label>
                <input
                  name="title"
                  defaultValue={inventory?.title ?? ""}
                  className={inputClass}
                  placeholder="e.g. 1 Kanal Designer Villa for Sale in Sector F-7 — Corner Plot"
                />
                <p className="text-[10px] text-primary-400 mt-1.5">
                  Leave blank to auto-generate from specs. Required before publishing to the public website.
                </p>
              </div>
            </div>

            {/* City & Room Specifications */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                <Layers className="h-4 w-4 text-accent-500" />
                <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                  City &amp; Room Specifications
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* City */}
                <div>
                  <label className={labelClass}>City</label>
                  <select
                    name="city"
                    defaultValue="Islamabad"
                    className={`${inputClass} cursor-pointer bg-neutral-100 font-bold`}
                  >
                    <option value="Islamabad">Islamabad</option>
                  </select>
                </div>

                {/* Bedrooms */}
                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-1">
                      <Bed className="h-3 w-3 text-neutral-400" /> Bedrooms
                    </span>
                  </label>
                  <input
                    name="bedrooms"
                    type="number"
                    min="0"
                    defaultValue={inventory?.bedrooms ?? ""}
                    placeholder="e.g. 3"
                    className={inputClass}
                  />
                </div>

                {/* Bathrooms */}
                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="h-3 w-3 text-neutral-400" /> Bathrooms
                    </span>
                  </label>
                  <input
                    name="bathrooms"
                    type="number"
                    min="0"
                    defaultValue={inventory?.bathrooms ?? ""}
                    placeholder="e.g. 4"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* High-Resolution Photos */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-accent-500" />
                  <div>
                    <h3 className="text-xs font-extrabold text-primary-900 uppercase tracking-wider">
                      Photos &amp; Attachments
                    </h3>
                    <p className="text-[10px] text-primary-400 font-normal">
                      Upload property photos for public website buyers.
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                    images.length >= MAX_IMAGES
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-accent-50 text-accent-700 border-accent-200"
                  }`}
                >
                  {images.length} / {MAX_IMAGES} Photos
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />

              {/* Dropzone Upload Trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || images.length >= MAX_IMAGES}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50/50 hover:bg-accent-50/30 hover:border-accent-400 px-6 py-6 text-xs text-primary-700 transition-all w-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {uploading ? (
                  <div className="flex items-center gap-2 text-accent-600 font-bold">
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    <span>{uploadProgress || "Compressing & uploading high-res photos..."}</span>
                  </div>
                ) : (
                  <>
                    <div className="h-10 w-10 rounded-xl bg-white text-accent-500 flex items-center justify-center shadow-xs border border-neutral-200 group-hover:scale-105 transition-transform">
                      <Upload className="h-5 w-5" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-primary-900">
                        {images.length >= MAX_IMAGES
                          ? `Maximum photo capacity reached (${MAX_IMAGES}/${MAX_IMAGES})`
                          : "Click to browse & upload inventory photos"}
                      </p>
                      <p className="text-[10px] text-primary-400 mt-0.5">
                        JPG, PNG, WebP · Automatically compressed for fast access
                      </p>
                    </div>
                  </>
                )}
              </button>

              {/* Image Preview Grid */}
              {images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
                  {images.map((url, index) => (
                    <div
                      key={url}
                      className="relative group aspect-square rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shadow-xs"
                    >
                      <img
                        src={url}
                        alt={`Photo ${index + 1}`}
                        className="w-full h-full object-cover"
                      />

                      {/* Cover badge on first image */}
                      {index === 0 && (
                        <span className="absolute top-1.5 left-1.5 bg-accent-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shadow-xs z-10 select-none">
                          ⭐ Cover
                        </span>
                      )}

                      {/* Delete hover overlay */}
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white cursor-pointer"
                        title="Remove image"
                      >
                        <Trash2 className="h-4 w-4 text-rose-300 hover:text-white transition-colors" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Modal Footer Save Action ────────────────────────────────── */}
          <div className="flex items-center justify-between p-3 sm:px-6 sm:py-3 border-t border-neutral-200 sticky bottom-0 bg-white/95 backdrop-blur-xs shrink-0">
            <p className="text-[11px] text-primary-400 hidden sm:block">
              {activeTab === "main"
                ? "Fields marked with * are required."
                : "Photos & Specs in this tab are optional for inventory, required for publishing."}
            </p>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial text-center px-3 sm:px-4 py-2 text-xs font-bold text-primary-700 hover:bg-neutral-100 rounded-xl border border-neutral-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || uploading}
                className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white px-4 sm:px-6 py-2 rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-70 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>
                  {isSubmitting
                    ? "Saving..."
                    : isEdit
                    ? "Save Changes"
                    : "Save Inventory Record"}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
