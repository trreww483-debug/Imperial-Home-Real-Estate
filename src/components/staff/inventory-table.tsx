"use client";

import { useState, useTransition, useMemo, useEffect } from "react";
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Search,
  Download,
  CheckCircle2,
  RefreshCw,
  Copy,
  X,
  AlertCircle,
  Pencil,
  Lock,
  MessageCircle,
  Building2,
  Flame,
  Rocket,
  Globe,
} from "lucide-react";
import {
  createStaffInventoryItem,
  updateStaffInventoryCell,
  deleteStaffInventoryItem,
  publishInventoryToProperty,
  StaffInventoryInput,
} from "@/app/actions/staff-inventory";
import { InventoryModal } from "./inventory-modal";
import { ConfirmModal, ModalVariant } from "@/components/ui/confirm-modal";
import { ISLAMABAD_SECTORS } from "@/config/locations";

export type InventoryRow = {
  id: string;
  createdById?: string | null;
  isContactHidden?: boolean;
  title: string | null;
  price: number | null;
  city: string | null;
  society: string | null;
  phase: string | null;
  sector?: string | null;
  block?: string | null;
  type: string | null;
  purpose: string | null;
  category: string | null;
  propertyType: string | null;
  status: string;
  label: string | null;
  address: string | null;
  street: string | null;
  plotNo?: string | null;
  number: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area: number | null;
  areaUnit: string | null;
  size: string | null;
  sizeUnit: string | null;
  description: string | null;
  detail: string | null;
  images: string[];
  contact: string | null;
  comment: string | null;
  createdBy?: {
    id?: string;
    name: string | null;
    email: string | null;
  } | null;
  createdAt: Date | string;
  updatedAt: Date | string;
};

interface InventoryTableProps {
  initialData: InventoryRow[];
  canAdd?: boolean;
  subtitle?: string;
  currentUserId?: string;
  isAdmin?: boolean;
}

// ── Dropdown Options matching Add Property Modal ─────────────────────────────
const SOCIETIES = [
  "Islamabad",
  "Sector F-6",
  "Sector F-7",
  "Sector F-8",
  "Sector F-10",
  "Sector F-11",
];

const PHASES = [
  "Phase 1",
  "Phase 2",
  "Phase 3",
  "Phase 4",
];

const PURPOSE_OPTIONS = [
  { value: "SALE", label: "For Sale" },
  { value: "RENT", label: "For Rent" },
  { value: "INVESTMENT", label: "Investment" },
];

const PROPERTY_CATEGORIES = [
  { value: "HOUSE", label: "House" },
  { value: "UPPER_PORTION", label: "Upper Portion" },
  { value: "LOWER_PORTION", label: "Lower Portion" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "PLOT", label: "Plot" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "SHOP", label: "Shop" },
  { value: "FARMHOUSE", label: "Farmhouse" },
  { value: "VILLA", label: "Villa" },
  { value: "BUILDING", label: "Building" },
];

const STATUS_OPTIONS = [
  { value: "AVAILABLE", label: "Available", bg: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { value: "SOLD", label: "Sold", bg: "bg-rose-100 text-rose-800 border-rose-300" },
  { value: "RENTED", label: "Rented", bg: "bg-blue-100 text-blue-800 border-blue-300" },
  { value: "RESERVED", label: "Reserved", bg: "bg-amber-100 text-amber-800 border-amber-300" },
];

const LABEL_OPTIONS = [
  { value: "NONE", label: "Standard" },
  { value: "HOT", label: "Hot" },
  { value: "SUPER_HOT", label: "Super Hot" },
];

const AREA_UNITS = [
  { value: "MARLA", label: "Marla", short: "M" },
  { value: "KANAL", label: "Kanal", short: "K" },
  { value: "SQYD", label: "Sq. Yard", short: "Yd" },
  { value: "SQFT", label: "Sqft", short: "Sq" },
];

function formatDate(dateVal: Date | string | undefined | null) {
  if (!dateVal) return "—";
  try {
    const d = new Date(dateVal);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return String(dateVal).slice(5, 10);
  }
}

function buildWhatsAppUrl(contact: string | null, row: InventoryRow) {
  if (!contact) return null;
  const cleanPhone = contact.replace(/\D/g, "");
  if (!cleanPhone) return null;
  const location = [row.phase, row.society, row.city].filter(Boolean).join(", ");
  const msg = `Hi, inquiring regarding inventory item: *${row.title || "Property"}* (${location}).\nPrice: Rs ${row.price?.toLocaleString() || "—"}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
}

function getSearchableRowCorpus(row: InventoryRow): string {
  const parts: string[] = [];

  // 1. Title
  if (row.title) parts.push(row.title);

  // 2. Date
  if (row.createdAt) {
    parts.push(formatDate(row.createdAt));
    try {
      const d = new Date(row.createdAt);
      parts.push(
        d.toLocaleString("default", { month: "long" }),
        d.toLocaleString("default", { month: "short" }),
        String(d.getFullYear()),
        String(d.getDate()),
        d.toISOString().slice(0, 10)
      );
    } catch {}
  }

  // 3. Agent (Posted By)
  if (row.createdBy?.name) parts.push(row.createdBy.name);
  if (row.createdBy?.email) parts.push(row.createdBy.email);

  // 4. Society, Phase, Sector, Block, City
  if (row.society) parts.push(row.society);
  if (row.phase) {
    parts.push(row.phase);
    const phaseNum = row.phase.replace(/\D/g, "");
    if (phaseNum) {
      parts.push(`p${phaseNum}`, `p-${phaseNum}`, `ph${phaseNum}`);
    }
  }
  if (row.sector) parts.push(row.sector);
  if (row.block) parts.push(row.block);
  if (row.city) parts.push(row.city);

  // 5. Street & NO / Plot No / Address
  if (row.street) {
    parts.push(row.street);
    parts.push(`st ${row.street}`, `street ${row.street}`);
  }
  if (row.number) {
    parts.push(row.number);
    parts.push(`no ${row.number}`, `plot ${row.number}`, `#${row.number}`);
  }
  if (row.plotNo) parts.push(row.plotNo);
  if (row.address) parts.push(row.address);

  // 6. Property Type & Category
  const cat = row.category || row.propertyType;
  if (cat) {
    parts.push(cat);
    const matchedCategory = PROPERTY_CATEGORIES.find(
      (c) => c.value.toUpperCase() === cat.toUpperCase()
    );
    if (matchedCategory) parts.push(matchedCategory.label);
  }

  // 7. Purpose & Type
  const purp = row.type || row.purpose;
  if (purp) {
    parts.push(purp);
    if (purp.toUpperCase() === "SALE") parts.push("for sale", "buy");
    if (purp.toUpperCase() === "RENT") parts.push("for rent", "rental");
    if (purp.toUpperCase() === "INVESTMENT") parts.push("invest");
  }

  // 8. Size + Unit
  const sizeVal = row.size || (row.area ? String(row.area) : "");
  const unitVal = row.sizeUnit || row.areaUnit || "";
  if (sizeVal) {
    parts.push(sizeVal);
    if (unitVal) {
      parts.push(unitVal);
      parts.push(`${sizeVal} ${unitVal}`, `${sizeVal}${unitVal}`);
    }
  }

  // 9. Price & PKR search terms
  if (row.price && !isNaN(row.price)) {
    parts.push(String(row.price));
    parts.push(row.price.toLocaleString("en-PK"));
    if (row.price >= 10000000) {
      const crore = row.price / 10000000;
      parts.push(
        `${crore} crore`,
        `${crore}cr`,
        `${crore.toFixed(1)} crore`,
        "crore",
        "cr"
      );
    }
    if (row.price >= 100000) {
      const lakh = row.price / 100000;
      parts.push(
        `${lakh} lakh`,
        `${lakh} lac`,
        `${lakh}l`,
        `${lakh.toFixed(1)} lakh`,
        "lakh",
        "lac"
      );
    }
    if (row.price >= 1000) {
      const thousand = row.price / 1000;
      parts.push(`${thousand} thousand`, `${thousand}k`);
    }
  }

  // 10. Status
  if (row.status) parts.push(row.status);

  // 11. Hot / Super Hot Label
  if (row.label) {
    parts.push(row.label);
    if (row.label.toUpperCase() === "HOT") parts.push("hot", "hot deal");
    if (row.label.toUpperCase() === "SUPER_HOT") parts.push("super hot", "superhot");
  }

  // 12. Contact (Raw & Clean Digits)
  if (row.contact) {
    parts.push(row.contact);
    const cleanDigits = row.contact.replace(/\D/g, "");
    if (cleanDigits) parts.push(cleanDigits);
  }

  // 13. Detail & Comments
  if (row.detail) parts.push(row.detail);
  if (row.description) parts.push(row.description);
  if (row.comment) parts.push(row.comment);

  return parts.join(" ").toLowerCase();
}

export function InventoryTable({
  initialData,
  canAdd = true,
  subtitle,
  currentUserId,
  isAdmin = false,
}: InventoryTableProps) {
  const [rows, setRows] = useState<InventoryRow[]>(initialData);
  const [isPending, startTransition] = useTransition();
  const [savingStatus, setSavingStatus] = useState<"saved" | "saving" | "error">("saved");
  const [errorMsg, setErrorMsg] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<InventoryRow | null>(null);
  const [initialModalTab, setInitialModalTab] = useState<"main" | "more">("main");

  // Confirmation / Alert Modal State
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant: ModalVariant;
    onConfirm?: () => Promise<void> | void;
    isLoading?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    variant: "info",
  });

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSector, setFilterSector] = useState("ALL");
  const [filterSociety, setFilterSociety] = useState("ALL");
  const [filterPhase, setFilterPhase] = useState("ALL");
  const [filterPropertyType, setFilterPropertyType] = useState("ALL");
  const [filterPurpose, setFilterPurpose] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  useEffect(() => {
    setRows(initialData);
  }, [initialData]);

  // Derived unique lists for dropdown filters
  const availableSocieties = useMemo(() => {
    const set = new Set<string>(SOCIETIES);
    rows.forEach((r) => {
      if (r.society) set.add(r.society);
    });
    return Array.from(set).filter(Boolean);
  }, [rows]);

  const availablePhases = useMemo(() => {
    const set = new Set<string>(PHASES);
    rows.forEach((r) => {
      if (r.phase) set.add(r.phase);
    });
    return Array.from(set).filter(Boolean);
  }, [rows]);

  // Intelligent multi-term filtered rows
  const filteredRows = useMemo(() => {
    const tokens = searchQuery
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return rows.filter((row) => {
      // 1. Search Query (All tokens must match somewhere in the row corpus)
      if (tokens.length > 0) {
        const rowCorpus = getSearchableRowCorpus(row);
        const matchesAllTokens = tokens.every((token) => rowCorpus.includes(token));
        if (!matchesAllTokens) return false;
      }

      // 2. Sector Filter (Islamabad F-6, F-7, F-8, F-10, F-11)
      if (filterSector !== "ALL") {
        const rowSector = `${row.sector || ""} ${row.block || ""} ${row.society || ""}`.toLowerCase();
        if (!rowSector.includes(filterSector.toLowerCase())) {
          return false;
        }
      }

      // 3. Society Filter
      if (filterSociety !== "ALL") {
        if (!row.society || row.society.toLowerCase() !== filterSociety.toLowerCase()) {
          return false;
        }
      }

      // 4. Phase Filter
      if (filterPhase !== "ALL") {
        if (!row.phase || row.phase.toLowerCase() !== filterPhase.toLowerCase()) {
          return false;
        }
      }

      // 4. Property Category/Type Filter
      if (filterPropertyType !== "ALL") {
        const categoryVal = (row.category || row.propertyType || "").toUpperCase();
        if (categoryVal !== filterPropertyType.toUpperCase()) {
          return false;
        }
      }

      // 5. Purpose Filter
      if (filterPurpose !== "ALL") {
        const purposeVal = (row.type || row.purpose || "").toUpperCase();
        if (purposeVal !== filterPurpose.toUpperCase()) {
          return false;
        }
      }

      // 6. Status Filter
      if (filterStatus !== "ALL") {
        const statusVal = (row.status || "AVAILABLE").toUpperCase();
        if (statusVal !== filterStatus.toUpperCase()) {
          return false;
        }
      }

      return true;
    });
  }, [rows, searchQuery, filterSector, filterSociety, filterPhase, filterPropertyType, filterPurpose, filterStatus]);

  // Handle inline cell update
  const handleCellBlur = (id: string, field: string, value: string | number | null) => {
    // Optimistically update local state
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, [field]: value };
        if (field === "area") updated.size = value ? String(value) : null;
        if (field === "size") updated.area = value ? parseFloat(value.toString()) : null;
        if (field === "areaUnit") updated.sizeUnit = String(value);
        if (field === "sizeUnit") updated.areaUnit = String(value);
        if (field === "detail") updated.description = String(value);
        if (field === "description") updated.detail = String(value);
        if (field === "type") updated.purpose = String(value);
        if (field === "purpose") updated.type = String(value);
        if (field === "category") updated.propertyType = String(value);
        if (field === "propertyType") updated.category = String(value);
        if (field === "sector") updated.block = String(value);
        if (field === "block") updated.sector = String(value);
        if (field === "number") updated.plotNo = String(value);
        if (field === "plotNo") updated.number = String(value);
        return updated;
      })
    );

    setSavingStatus("saving");
    setErrorMsg("");

    startTransition(async () => {
      const res = await updateStaffInventoryCell(id, field, value);
      if (!res.success) {
        setSavingStatus("error");
        setErrorMsg(res.error || "Failed to save cell change");
      } else {
        setSavingStatus("saved");
      }
    });
  };

  // Open Modal for Add
  const handleOpenAddModal = () => {
    setSelectedInventory(null);
    setInitialModalTab("main");
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (row: InventoryRow, tab: "main" | "more" = "main") => {
    setSelectedInventory(row);
    setInitialModalTab(tab);
    setIsModalOpen(true);
  };

  // Handle Modal Save Callback
  const handleModalSuccess = (savedItem: InventoryRow, isEdit: boolean) => {
    if (isEdit) {
      setRows((prev) => prev.map((r) => (r.id === savedItem.id ? savedItem : r)));
    } else {
      setRows((prev) => [savedItem, ...prev]);
    }
  };

  // Handle Publish to Properties
  const handlePublishToProperties = (row: InventoryRow) => {
    // Collect ALL missing requirements in one pass
    const missing: { label: string; tab: "main" | "more" }[] = [];

    if (!row.title) missing.push({ label: "Title (listing headline)", tab: "more" });
    if (!row.society) missing.push({ label: "Society", tab: "main" });
    if (!row.area && !row.size) missing.push({ label: "Size", tab: "main" });
    if (!row.price) missing.push({ label: "Price", tab: "main" });
    if (!row.images || row.images.length === 0)
      missing.push({ label: "Photos (at least 1)", tab: "more" });

    if (missing.length > 0) {
      // Determine which tab to open: if any "main" tab field is missing → main; else → more
      const openTab: "main" | "more" = missing.some((m) => m.tab === "main")
        ? "main"
        : "more";

      const hasPhotos = missing.some((m) => m.label.startsWith("Photos"));
      const variant = hasPhotos && missing.length === 1 ? "image-warning" : "warning";

      setModalConfig({
        isOpen: true,
        title: "Complete Required Fields Before Publishing",
        message: `To publish this listing to the public website, the following ${missing.length === 1 ? "field is" : "fields are"} required:\n\n${missing.map((m) => `• ${m.label}`).join("\n")}\n\nPlease fill these in, then try publishing again.`,
        confirmText: "Fill in Fields",
        cancelText: "Not Now",
        variant,
        onConfirm: () => {
          setModalConfig((prev) => ({ ...prev, isOpen: false }));
          handleOpenEditModal(row, openTab);
        },
      });
      return;
    }

    setModalConfig({
      isOpen: true,
      title: "Publish to Public Properties?",
      message: `Are you sure you want to list "${row.title || "this inventory item"}" on the public website?\n\nIt will immediately be visible to all visitors on /properties.`,
      confirmText: "Publish Now",
      cancelText: "Cancel",
      variant: "publish",
      onConfirm: async () => {
        setModalConfig((prev) => ({ ...prev, isLoading: true }));
        setSavingStatus("saving");
        const res = await publishInventoryToProperty(row.id);
        if (res.success) {
          setSavingStatus("saved");
          setModalConfig({
            isOpen: true,
            title: "Published Successfully!",
            message:
              "🎉 This inventory listing has been published to the public properties page. Visitors can now view it on the website.",
            confirmText: "Awesome",
            variant: "success",
            onConfirm: undefined,
            isLoading: false,
          });
        } else {
          setSavingStatus("error");
          // Server may also return missing field errors — surface them
          const serverMsg =
            (res as any).missingFields?.length > 0
              ? `Missing: ${(res as any).missingFields.join(", ")}`
              : res.error || "An error occurred while publishing.";
          setModalConfig({
            isOpen: true,
            title: "Publishing Failed",
            message: serverMsg,
            confirmText: "Close",
            variant: "warning",
            onConfirm: undefined,
            isLoading: false,
          });
        }
      },
    });
  };

  // Handle Delete
  const handleDeleteRow = (id: string, title?: string | null) => {
    setModalConfig({
      isOpen: true,
      title: "Delete Inventory Record?",
      message: `Are you sure you want to delete "${title || "this item"}"? This action cannot be undone.`,
      confirmText: "Delete Record",
      cancelText: "Keep Item",
      variant: "danger",
      onConfirm: async () => {
        setModalConfig((prev) => ({ ...prev, isLoading: true }));
        setRows((prev) => prev.filter((r) => r.id !== id));
        const res = await deleteStaffInventoryItem(id);
        if (!res.error) {
          setSavingStatus("saved");
        } else {
          setSavingStatus("error");
          setErrorMsg("Failed to delete row");
        }
        setModalConfig((prev) => ({ ...prev, isOpen: false, isLoading: false }));
      },
    });
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (rows.length === 0) return;
    const headers = [
      "Date",
      "Agent",
      "Society",
      "Phase",
      "Sector/Block",
      "Property Type",
      "Purpose",
      "Size",
      "Size Unit",
      "Street#",
      "NO#",
      "Detail",
      "Price",
      "Status",
      "Hot/SuperHot",
      "Contact",
      "Comments",
    ];

    const csvRows = rows.map((r) => {
      const isOwner = !currentUserId || r.createdById === currentUserId || (r as any).createdBy?.id === currentUserId;
      const canViewContact = isAdmin || isOwner || !r.isContactHidden;
      const contactVal = canViewContact && r.contact ? r.contact : "Private (Confidential)";

      return [
        `"${formatDate(r.createdAt)}"`,
        `"${(r.createdBy?.name || "Staff").replace(/"/g, '""')}"`,
        `"${(r.society || "").replace(/"/g, '""')}"`,
        `"${(r.phase || "").replace(/"/g, '""')}"`,
        `"${(r.sector || r.block || "").replace(/"/g, '""')}"`,
        `"${(r.category || r.propertyType || "House").replace(/"/g, '""')}"`,
        `"${(r.type || r.purpose || "Sale").replace(/"/g, '""')}"`,
        `"${r.size || r.area || ""}"`,
        `"${r.sizeUnit || r.areaUnit || "Marla"}"`,
        `"${(r.street || "").replace(/"/g, '""')}"`,
        `"${(r.number || r.plotNo || "").replace(/"/g, '""')}"`,
        `"${(r.detail || r.description || "").replace(/"/g, '""')}"`,
        `"${r.price || 0}"`,
        `"${(r.status || "AVAILABLE").replace(/"/g, '""')}"`,
        `"${(r.label || "NONE").replace(/"/g, '""')}"`,
        `"${contactVal.replace(/"/g, '""')}"`,
        `"${(r.comment || "").replace(/"/g, '""')}"`,
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...csvRows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `ImperialHome_Inventory_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters =
    searchQuery ||
    filterSector !== "ALL" ||
    filterSociety !== "ALL" ||
    filterPhase !== "ALL" ||
    filterPropertyType !== "ALL" ||
    filterPurpose !== "ALL" ||
    filterStatus !== "ALL";

  const clearFilters = () => {
    setSearchQuery("");
    setFilterSector("ALL");
    setFilterSociety("ALL");
    setFilterPhase("ALL");
    setFilterPropertyType("ALL");
    setFilterPurpose("ALL");
    setFilterStatus("ALL");
  };

  return (
    <div className="space-y-4 w-full">
      {/* ── Top Header Toolbar ────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-accent-500 flex items-center justify-center text-white shadow-md shrink-0">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-primary-900 tracking-tight">
                Staff Inventory Management
              </h1>
              {savingStatus === "saving" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  <RefreshCw className="h-3 w-3 animate-spin" /> Saving...
                </span>
              )}
              {savingStatus === "saved" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent-50 text-accent-700 border border-accent-200">
                  <CheckCircle2 className="h-3 w-3 text-accent-600" /> Auto-Saved
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-primary-500 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Action CTAs */}
        <div className="flex items-center gap-2.5 self-start md:self-auto">
          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-primary-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors border border-neutral-200 shadow-xs disabled:opacity-50 cursor-pointer"
            title="Export master inventory to CSV file"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Add New Inventory Modal */}
          {canAdd && (
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-accent-500 hover:bg-accent-600 rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Inventory</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Filters Toolbar ──────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search society, phase, plot#, street#, size, price, agent, contact, status..."
            className="w-full pl-9 pr-8 py-2 text-xs font-medium text-primary-900 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:bg-white transition-all placeholder:text-neutral-400 shadow-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/80 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns & Stats */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Result Count Indicator */}
          {hasActiveFilters && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-accent-50 text-accent-700 border border-accent-200 text-xs font-bold shrink-0">
              <span>
                {filteredRows.length} of {rows.length} {filteredRows.length === 1 ? "match" : "matches"}
              </span>
            </div>
          )}

          {/* Sector filter */}
          <select
            value={filterSector}
            onChange={(e) => setFilterSector(e.target.value)}
            className="h-9 px-2.5 text-xs font-bold text-accent-800 bg-accent-50/60 rounded-xl border border-accent-200 focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer"
          >
            <option value="ALL">Sector: All</option>
            {ISLAMABAD_SECTORS.map((sec) => (
              <option key={sec} value={sec}>
                Sector {sec}
              </option>
            ))}
          </select>

          {/* Society filter */}
          <select
            value={filterSociety}
            onChange={(e) => setFilterSociety(e.target.value)}
            className="h-9 px-2.5 text-xs font-semibold text-neutral-700 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer"
          >
            <option value="ALL">Society: All</option>
            {availableSocieties.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Phase filter */}
          <select
            value={filterPhase}
            onChange={(e) => setFilterPhase(e.target.value)}
            className="h-9 px-2.5 text-xs font-semibold text-neutral-700 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer"
          >
            <option value="ALL">Phase: All</option>
            {availablePhases.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Property Category / Type filter */}
          <select
            value={filterPropertyType}
            onChange={(e) => setFilterPropertyType(e.target.value)}
            className="h-9 px-2.5 text-xs font-semibold text-neutral-700 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer"
          >
            <option value="ALL">Type: All</option>
            {PROPERTY_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>

          {/* Purpose filter */}
          <select
            value={filterPurpose}
            onChange={(e) => setFilterPurpose(e.target.value)}
            className="h-9 px-2.5 text-xs font-semibold text-neutral-700 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer"
          >
            <option value="ALL">Purpose: All</option>
            {PURPOSE_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-9 px-2.5 text-xs font-semibold text-neutral-700 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer"
          >
            <option value="ALL">Status: All</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Master Inventory Table Grid ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col w-full">
        <div className="w-full overflow-x-auto overflow-y-auto max-h-[calc(100vh-280px)] min-h-[380px]">
          <table className="min-w-[1500px] w-full border-collapse text-left select-text">
            {/* Headers for all 16 required columns */}
            <thead className="sticky top-0 z-20 bg-neutral-100 shadow-[0_1px_0_0_#cbd5e1]">
              <tr className="border-b border-neutral-300 text-[10px] font-bold text-neutral-700 uppercase tracking-tight">
                <th className="w-10 px-1 py-2 bg-neutral-200 border-r border-b border-neutral-300 text-center font-mono text-[9px] text-neutral-500 select-none">
                  #
                </th>
                {/* 1. Date */}
                <th className="w-20 px-2 py-2 border-r border-neutral-300 truncate" title="Date Added">Date</th>
                {/* 2. Agent */}
                <th className="w-24 px-2 py-2 border-r border-neutral-300 truncate" title="Posted By (Agent)">Agent</th>
                {/* 3. Society */}
                <th className="w-28 px-2 py-2 border-r border-neutral-300 truncate" title="Society">Society</th>
                {/* 4. Phase */}
                <th className="w-24 px-2 py-2 border-r border-neutral-300 truncate" title="Phase">Phase</th>
                {/* 5. Sector/Block */}
                <th className="w-28 px-2 py-2 border-r border-neutral-300 truncate" title="Sector / Block">Sector/Block</th>
                {/* 6. Property Type */}
                <th className="w-28 px-2 py-2 border-r border-neutral-300 truncate" title="Property Type">Property Type</th>
                {/* 7. Purpose */}
                <th className="w-24 px-2 py-2 border-r border-neutral-300 truncate" title="Purpose">Purpose</th>
                {/* 8. Size + Size unit */}
                <th className="w-28 px-2 py-2 border-r border-neutral-300 truncate" title="Size + Unit">Size + Unit</th>
                {/* 9. Street# */}
                <th className="w-24 px-2 py-2 border-r border-neutral-300 truncate" title="Street#">Street#</th>
                {/* 10. NO# */}
                <th className="w-20 px-2 py-2 border-r border-neutral-300 truncate" title="NO# / Plot No">NO#</th>
                {/* 11. Detail */}
                <th className="w-36 px-2 py-2 border-r border-neutral-300 truncate" title="Detail / Description">Detail</th>
                {/* 12. Price */}
                <th className="w-28 px-2 py-2 border-r border-neutral-300 truncate" title="Price (PKR)">Price</th>
                {/* 13. Status */}
                <th className="w-28 px-2 py-2 border-r border-neutral-300 truncate" title="Status">Status</th>
                {/* 14. Hot/SuperHot */}
                <th className="w-24 px-2 py-2 border-r border-neutral-300 truncate" title="Hot / Super Hot">Hot/SuperHot</th>
                {/* 15. Contact (private) */}
                <th className="w-32 px-2 py-2 border-r border-neutral-300 truncate" title="Contact (Private)">Contact (Private)</th>
                {/* 16. Comments */}
                <th className="w-36 px-2 py-2 border-r border-neutral-300 truncate" title="Comments / Notes">Comments</th>
                {/* Actions */}
                <th className="w-24 px-2 py-2 text-center truncate">Actions</th>
              </tr>
            </thead>

            {/* Table Rows */}
            <tbody className="divide-y divide-neutral-200 font-sans text-[11px] bg-white">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={18} className="py-16 text-center text-neutral-400 bg-neutral-50/50">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-md mx-auto px-4">
                      {rows.length === 0 ? (
                        <>
                          <FileSpreadsheet className="h-10 w-10 text-neutral-300" />
                          <p className="font-bold text-sm text-neutral-700">
                            Your Inventory Sheet is empty
                          </p>
                          <p className="text-xs text-neutral-400">
                            Click the button below to add your first inventory entry.
                          </p>
                          {canAdd && (
                            <button
                              type="button"
                              onClick={handleOpenAddModal}
                              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-accent-500 hover:bg-accent-600 transition-colors shadow-sm cursor-pointer"
                            >
                              <Plus className="h-4 w-4" />
                              <span>Add First Entry</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          <Search className="h-10 w-10 text-accent-400" />
                          <p className="font-bold text-sm text-neutral-800">
                            No inventory items found matching your filters
                          </p>
                          {searchQuery && (
                            <p className="text-xs text-accent-700 bg-accent-50 px-3 py-1 rounded-lg border border-accent-200 font-medium">
                              Search query: &ldquo;{searchQuery}&rdquo;
                            </p>
                          )}
                          <p className="text-xs text-neutral-400">
                            Try adjusting your search terms or clearing active filters to see all entries.
                          </p>
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-accent-700 bg-accent-50 hover:bg-accent-100 border border-accent-200 transition-colors cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Clear Search &amp; Filters</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, index) => {
                  const currentStatus = STATUS_OPTIONS.find(
                    (s) => s.value.toUpperCase() === (row.status || "AVAILABLE").toUpperCase()
                  ) || STATUS_OPTIONS[0];

                  const agentName = row.createdBy?.name || "Staff";
                  const isOwner = !currentUserId || row.createdById === currentUserId || (row as any).createdBy?.id === currentUserId;
                  const canViewContact = isAdmin || isOwner || !row.isContactHidden;
                  const canManageItem = isAdmin || isOwner;
                  const waUrl = canViewContact ? buildWhatsAppUrl(row.contact, row) : null;

                  return (
                    <tr
                      key={row.id}
                      className="group hover:bg-accent-50/20 transition-colors border-b border-neutral-200"
                    >
                      {/* Row Index */}
                      <td className="w-10 px-1 py-1.5 bg-neutral-50 group-hover:bg-accent-50/50 border-r border-neutral-200 text-center font-mono text-[10px] text-neutral-400 select-none truncate">
                        {index + 1}
                      </td>

                      {/* 1. Date */}
                      <td
                        className="w-20 px-2 py-1.5 border-r border-neutral-200 text-[10px] font-mono text-neutral-600 truncate select-none bg-neutral-50/20"
                        title={row.createdAt ? new Date(row.createdAt).toLocaleDateString() : ""}
                      >
                        {formatDate(row.createdAt)}
                      </td>

                      {/* 2. Agent */}
                      <td
                        className="w-24 px-2 py-1.5 border-r border-neutral-200 text-[11px] font-medium text-neutral-800 truncate select-none bg-neutral-50/20"
                        title={agentName}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="h-4 w-4 rounded-full bg-accent-500 text-white flex items-center justify-center text-[9px] font-bold shrink-0">
                            {agentName.charAt(0).toUpperCase()}
                          </div>
                          <span className="truncate font-semibold text-neutral-700">
                            {agentName}
                          </span>
                        </div>
                      </td>

                      {/* 3. Society */}
                      <td className="w-28 p-1 border-r border-neutral-200 overflow-hidden">
                        <select
                          value={row.society || ""}
                          disabled={!canManageItem}
                          onChange={(e) => handleCellBlur(row.id, "society", e.target.value)}
                          className="w-full text-[10px] font-semibold py-0.5 px-1 bg-transparent rounded border-0 hover:bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-500 cursor-pointer truncate disabled:opacity-80 disabled:cursor-default"
                        >
                          <option value="">— None —</option>
                          {SOCIETIES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 4. Phase */}
                      <td className="w-24 p-1 border-r border-neutral-200 overflow-hidden">
                        <select
                          value={row.phase || ""}
                          disabled={!canManageItem}
                          onChange={(e) => handleCellBlur(row.id, "phase", e.target.value)}
                          className="w-full text-[10px] font-semibold py-0.5 px-1 bg-transparent rounded border-0 hover:bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-500 cursor-pointer truncate disabled:opacity-80 disabled:cursor-default"
                        >
                          <option value="">— None —</option>
                          {PHASES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 5. Sector/Block */}
                      <td className="w-28 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <EditableCell
                          initialValue={row.sector || row.block || ""}
                          placeholder="Sector C / Blk B"
                          disabled={!canManageItem}
                          onSave={(val) => {
                            handleCellBlur(row.id, "sector", val);
                            handleCellBlur(row.id, "block", val);
                          }}
                        />
                      </td>

                      {/* 6. Property Type */}
                      <td className="w-28 p-1 border-r border-neutral-200 overflow-hidden">
                        <select
                          value={(row.category || row.propertyType || "HOUSE").toUpperCase()}
                          disabled={!canManageItem}
                          onChange={(e) => {
                            handleCellBlur(row.id, "category", e.target.value);
                            handleCellBlur(row.id, "propertyType", e.target.value);
                          }}
                          className="w-full text-[10px] font-semibold py-0.5 px-1 bg-transparent rounded border-0 hover:bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-500 cursor-pointer truncate disabled:opacity-80 disabled:cursor-default"
                        >
                          {PROPERTY_CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 7. Purpose */}
                      <td className="w-24 p-1 border-r border-neutral-200 overflow-hidden">
                        <select
                          value={(row.type || row.purpose || "SALE").toUpperCase()}
                          disabled={!canManageItem}
                          onChange={(e) => {
                            handleCellBlur(row.id, "type", e.target.value);
                            handleCellBlur(row.id, "purpose", e.target.value);
                          }}
                          className="w-full text-[10px] font-semibold py-0.5 px-1 bg-transparent rounded border-0 hover:bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-500 cursor-pointer truncate disabled:opacity-80 disabled:cursor-default"
                        >
                          {PURPOSE_OPTIONS.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 8. Size + Size Unit */}
                      <td className="w-28 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <div className="flex items-center h-full w-full">
                          <EditableCell
                            initialValue={row.size ? String(row.size) : row.area ? String(row.area) : ""}
                            placeholder="5"
                            className="w-14 min-w-0"
                            disabled={!canManageItem}
                            onSave={(val) => {
                              handleCellBlur(row.id, "size", val);
                              handleCellBlur(row.id, "area", val);
                            }}
                          />
                          <select
                            value={(row.areaUnit || row.sizeUnit || "MARLA").toUpperCase()}
                            disabled={!canManageItem}
                            onChange={(e) => {
                              handleCellBlur(row.id, "areaUnit", e.target.value);
                              handleCellBlur(row.id, row.sizeUnit ? "sizeUnit" : "areaUnit", e.target.value);
                            }}
                            className="text-[9px] font-bold text-neutral-600 bg-neutral-100 px-1 py-1 rounded border-l border-neutral-200 focus:outline-none cursor-pointer shrink-0 disabled:opacity-80 disabled:cursor-default"
                          >
                            {AREA_UNITS.map((u) => (
                              <option key={u.value} value={u.value} title={u.label}>
                                {u.short}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* 9. Street# */}
                      <td className="w-24 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <EditableCell
                          initialValue={row.street || ""}
                          placeholder="St 14"
                          disabled={!canManageItem}
                          onSave={(val) => handleCellBlur(row.id, "street", val)}
                        />
                      </td>

                      {/* 10. NO# */}
                      <td className="w-20 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <EditableCell
                          initialValue={row.number || row.plotNo || ""}
                          placeholder="25-A"
                          disabled={!canManageItem}
                          onSave={(val) => {
                            handleCellBlur(row.id, "number", val);
                            handleCellBlur(row.id, "plotNo", val);
                          }}
                        />
                      </td>

                      {/* 11. Detail */}
                      <td className="w-36 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <EditableCell
                          initialValue={row.detail || row.description || ""}
                          placeholder="Corner house, designer..."
                          disabled={!canManageItem}
                          onSave={(val) => {
                            handleCellBlur(row.id, "detail", val);
                            handleCellBlur(row.id, "description", val);
                          }}
                        />
                      </td>

                      {/* 12. Price */}
                      <td className="w-28 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <EditableCell
                          initialValue={row.price ? String(row.price) : ""}
                          placeholder="25000000"
                          className="font-mono text-accent-700 font-bold"
                          disabled={!canManageItem}
                          onSave={(val) => handleCellBlur(row.id, "price", val)}
                        />
                      </td>

                      {/* 13. Status */}
                      <td className="w-28 p-1 border-r border-neutral-200 overflow-hidden">
                        <select
                          value={(row.status || "AVAILABLE").toUpperCase()}
                          disabled={!canManageItem}
                          onChange={(e) => handleCellBlur(row.id, "status", e.target.value)}
                          className={`w-full text-[10px] font-bold py-1 px-1.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-accent-500 cursor-pointer ${currentStatus.bg} disabled:opacity-80 disabled:cursor-default`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s.value} value={s.value} className="bg-white text-neutral-900">
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 14. Hot/Superhot */}
                      <td className="w-24 p-1 border-r border-neutral-200 overflow-hidden">
                        <select
                          value={(row.label || "NONE").toUpperCase()}
                          disabled={!canManageItem}
                          onChange={(e) => handleCellBlur(row.id, "label", e.target.value)}
                          className="w-full text-[10px] font-bold py-1 px-1 bg-transparent rounded border-0 hover:bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-500 cursor-pointer truncate disabled:opacity-80 disabled:cursor-default"
                        >
                          {LABEL_OPTIONS.map((l) => (
                            <option key={l.value} value={l.value}>
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 15. Contact (private) */}
                      <td className="w-32 p-0 border-r border-neutral-200 relative overflow-hidden">
                        {canViewContact && row.contact ? (
                          <div className="flex items-center h-full w-full px-1">
                            <Lock className="h-3 w-3 text-neutral-400 shrink-0 mr-1" />
                            {canManageItem ? (
                              <EditableCell
                                initialValue={row.contact || ""}
                                placeholder="0300-1234567"
                                className="font-mono text-[10px]"
                                onSave={(val) => handleCellBlur(row.id, "contact", val)}
                              />
                            ) : (
                              <span className="font-mono text-[10px] text-neutral-700 px-1 py-0.5 truncate select-all">
                                {row.contact}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div
                            className="flex items-center h-full w-full px-2 py-1 text-[10px] text-neutral-400 font-mono italic select-none bg-neutral-50/50"
                            title={`Contact number is confidential to ${agentName}`}
                          >
                            <Lock className="h-3 w-3 text-neutral-400 shrink-0 mr-1.5" />
                            <span>••••••••••• (Private)</span>
                          </div>
                        )}
                      </td>

                      {/* 16. Comments */}
                      <td className="w-36 p-0 border-r border-neutral-200 relative overflow-hidden">
                        <EditableCell
                          initialValue={row.comment || ""}
                          placeholder="Private commission..."
                          disabled={!canManageItem}
                          onSave={(val) => handleCellBlur(row.id, "comment", val)}
                        />
                      </td>

                      {/* Actions */}
                      <td className="w-24 px-1.5 py-1 text-center whitespace-nowrap space-x-1">
                        {/* WhatsApp */}
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex p-1 text-accent-700 bg-accent-50 hover:bg-accent-100 rounded border border-accent-200 transition-colors"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                        ) : null}

                        {/* List / Publish to Public Website Properties */}
                        {canAdd && canManageItem && (
                          <button
                            type="button"
                            onClick={() => handlePublishToProperties(row)}
                            className="inline-flex p-1 text-accent-700 bg-accent-50 hover:bg-accent-500 hover:text-white rounded border border-accent-200 transition-colors cursor-pointer"
                            title="List / Publish to Public Website Properties"
                          >
                            <Globe className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {/* Edit in modal */}
                        {canManageItem ? (
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(row)}
                            className="p-1 text-neutral-500 hover:text-accent-600 hover:bg-neutral-100 rounded transition-colors cursor-pointer"
                            title="Open in full editor modal"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span
                            className="inline-block p-1 text-neutral-300 select-none"
                            title={`Created by ${agentName}`}
                          >
                            <Pencil className="h-3.5 w-3.5 opacity-30" />
                          </span>
                        )}

                        {/* Delete */}
                        {canAdd && canManageItem && (
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.id, row.title)}
                            className="p-1 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-3 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between text-[11px] text-primary-500">
          <span className="font-bold">Total Entries: {rows.length}</span>
          <span>
            Showing {filteredRows.length} of {rows.length} rows
          </span>
        </div>
      </div>

      {/* Full Edit/Add Modal */}
      <InventoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        inventory={selectedInventory}
        initialTab={initialModalTab}
        onSuccess={handleModalSuccess}
      />

      {/* Corporate Confirmation & Alert Dialog */}
      <ConfirmModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
        variant={modalConfig.variant}
        isLoading={modalConfig.isLoading}
      />
    </div>
  );
}

// ── Inline Editable Cell Component ───────────────────────────────────────────
function EditableCell({
  initialValue,
  onSave,
  placeholder,
  className = "",
  disabled = false,
}: {
  initialValue: string;
  onSave: (val: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleBlur = () => {
    setIsEditing(false);
    if (value !== initialValue) {
      onSave(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    } else if (e.key === "Escape") {
      setValue(initialValue);
      setIsEditing(false);
    }
  };

  if (disabled) {
    return (
      <span className={`block w-full h-8 px-1.5 py-2 text-[11px] text-neutral-700 truncate select-text ${className}`}>
        {value || <span className="text-neutral-400 italic font-normal">{placeholder || "—"}</span>}
      </span>
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onFocus={() => setIsEditing(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      className={`w-full h-8 px-1.5 py-1 text-[11px] bg-transparent border-0 rounded hover:bg-neutral-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-accent-500 transition-colors truncate ${
        isEditing ? "bg-white ring-1 ring-accent-500" : ""
      } ${className}`}
    />
  );
}
