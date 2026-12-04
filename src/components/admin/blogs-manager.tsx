"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  Sparkles,
} from "lucide-react";
import { BLOG_CATEGORIES } from "@/config/blogs";
import {
  createBlog,
  updateBlog,
  toggleBlogPublished,
  deleteBlog,
} from "@/app/actions/blogs";

export interface BlogRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  authorName: string | null;
  readTime: number;
  isPublished: boolean;
  publishedAt: string | Date;
  createdAt: string | Date;
  author?: { name: string | null; email: string | null } | null;
}

interface BlogsManagerProps {
  initialBlogs: BlogRow[];
  defaultAuthorName: string;
}

export function BlogsManager({
  initialBlogs,
  defaultAuthorName,
}: BlogsManagerProps) {
  const [blogs, setBlogs] = useState<BlogRow[]>(initialBlogs);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogRow | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(BLOG_CATEGORIES[0]);
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  // Feedback & loading
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const notify = (text: string, type: "success" | "error") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const openCreateModal = () => {
    setEditingBlog(null);
    setTitle("");
    setCategory(BLOG_CATEGORIES[0]);
    setAuthorName(defaultAuthorName);
    setExcerpt("");
    setContent("");
    setIsPublished(true);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (blog: BlogRow) => {
    setEditingBlog(blog);
    setTitle(blog.title);
    setCategory(blog.category);
    setAuthorName(blog.authorName || defaultAuthorName);
    setExcerpt(blog.excerpt);
    setContent(blog.content);
    setIsPublished(blog.isPublished);
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    const payload = {
      title,
      category,
      authorName,
      excerpt,
      content,
      isPublished,
    };

    const res = editingBlog
      ? await updateBlog(editingBlog.id, payload)
      : await createBlog(payload);

    setSaving(false);

    if (!res.success || !res.blog) {
      setFormError(res.error || "Failed to save blog post.");
      return;
    }

    if (editingBlog) {
      setBlogs((prev) =>
        prev.map((b) => (b.id === editingBlog.id ? (res.blog as BlogRow) : b))
      );
      notify("Blog post updated successfully!", "success");
    } else {
      setBlogs((prev) => [res.blog as BlogRow, ...prev]);
      notify(
        res.blog.isPublished
          ? "Blog post published!"
          : "Blog post saved as draft.",
        "success"
      );
    }

    setModalOpen(false);
  };

  const handleTogglePublish = async (blog: BlogRow) => {
    setBusyId(blog.id);
    const res = await toggleBlogPublished(blog.id);
    setBusyId(null);

    if (res.success && res.blog) {
      setBlogs((prev) =>
        prev.map((b) => (b.id === blog.id ? (res.blog as BlogRow) : b))
      );
      notify(
        res.blog.isPublished ? "Blog published live." : "Blog moved to drafts.",
        "success"
      );
    } else {
      notify(res.error || "Failed to update status.", "error");
    }
  };

  const handleDelete = async (blog: BlogRow) => {
    if (!confirm(`Delete blog post "${blog.title}" permanently?`)) return;
    setBusyId(blog.id);
    const res = await deleteBlog(blog.id);
    setBusyId(null);

    if (res.success) {
      setBlogs((prev) => prev.filter((b) => b.id !== blog.id));
      notify("Blog post deleted.", "success");
    } else {
      notify(res.error || "Failed to delete blog post.", "error");
    }
  };

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      if (statusFilter === "PUBLISHED" && !b.isPublished) return false;
      if (statusFilter === "DRAFT" && b.isPublished) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.title.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [blogs, statusFilter, searchQuery]);

  const publishedCount = blogs.filter((b) => b.isPublished).length;
  const draftCount = blogs.length - publishedCount;

  const inputClass =
    "w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs font-medium text-primary-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all";
  const labelClass = "block text-xs font-bold text-neutral-700 mb-1.5";

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-primary-950 flex items-center gap-2.5">
            <BookOpen className="h-6 w-6 text-accent-500" />
            Blog Management
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Publish text-focused articles, CDA sector guides, and market insights on{" "}
            <Link href="/blogs" target="_blank" className="text-accent-600 font-semibold hover:underline">
              /blogs
            </Link>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Write New Blog
        </button>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2.5 border ${
            toast.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Stats + Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: `All Posts (${blogs.length})` },
            { key: "PUBLISHED", label: `Published (${publishedCount})` },
            { key: "DRAFT", label: `Drafts (${draftCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-primary-900 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search blogs by title or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-4 py-2 text-xs font-medium text-primary-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>
      </div>

      {/* Blog List */}
      {filteredBlogs.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-neutral-200 text-center">
          <FileText className="h-10 w-10 text-neutral-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-primary-900">No blog posts found</h3>
          <p className="text-xs text-neutral-500 mt-1 mb-5">
            {blogs.length === 0
              ? "Write your first market update or Islamabad real estate guide to engage visitors."
              : "Try clearing your search or status filter."}
          </p>
          {blogs.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Create First Blog Post
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBlogs.map((blog) => (
            <article
              key={blog.id}
              className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs hover:border-neutral-300 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-primary-50 text-primary-800 text-[10px] font-bold uppercase tracking-wider">
                    {blog.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      blog.isPublished
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {blog.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-primary-950 line-clamp-2 leading-snug">
                    {blog.title}
                  </h2>
                  <p className="text-xs text-neutral-600 line-clamp-3 mt-2 leading-relaxed">
                    {blog.excerpt}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-neutral-500 font-medium">
                  <span>{blog.authorName || blog.author?.name || "Admin"}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {blog.readTime} min read •{" "}
                    {new Date(blog.publishedAt).toLocaleDateString("en-PK", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(blog)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-primary-900 text-[11px] font-bold cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === blog.id}
                      onClick={() => handleTogglePublish(blog)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-primary-800 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      title={blog.isPublished ? "Move to Drafts" : "Publish Now"}
                    >
                      {blog.isPublished ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3 text-emerald-600" />
                          Publish
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {blog.isPublished && (
                      <Link
                        href={`/blogs/${blog.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-accent-600 hover:bg-accent-50 transition-colors"
                        title="View live blog"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    <button
                      type="button"
                      disabled={busyId === blog.id}
                      onClick={() => handleDelete(blog)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                      title="Delete blog"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-5">
          <div className="bg-white rounded-3xl shadow-2xl border border-neutral-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-primary-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center">
                  <BookOpen className="h-4.5 w-4.5 text-accent-400" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">
                    {editingBlog ? "Edit Blog Post" : "Write New Blog Post"}
                  </h2>
                  <p className="text-[11px] text-primary-200">
                    Text-only editorial article (no images required)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className={labelClass}>Blog Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Top CDA Sectors to Invest in Islamabad in 2026"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputClass}
                  >
                    {BLOG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Author Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Mr. Abideen"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Short Summary / Excerpt{" "}
                  <span className="font-normal text-neutral-400">
                    (Optional — auto-generated from content if left empty)
                  </span>
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A 1-2 sentence overview shown on the /blogs listing cards..."
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-neutral-700">
                    Article Content *
                  </label>
                  <span className="text-[10px] text-neutral-400 inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-accent-500" />
                    Tip: Start lines with ## for headings or - for bullet points
                  </span>
                </div>
                <textarea
                  rows={11}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    "Write your full article here...\n\n## Why CDA Sectors Hold Value\n- Prime location & master planning\n- Strong rental yield across residential & commercial units"
                  }
                  className={`${inputClass} font-normal leading-relaxed`}
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-neutral-50 border border-neutral-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded accent-accent-500"
                />
                <span className="text-xs font-bold text-primary-900">
                  Publish immediately on the public website (/blogs)
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-bold text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingBlog
                    ? "Update Blog Post"
                    : isPublished
                    ? "Publish Blog Post"
                    : "Save Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
