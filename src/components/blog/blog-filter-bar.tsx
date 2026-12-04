"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronDown, SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { BLOG_CATEGORIES } from "@/config/blogs";

interface BlogFilterBarProps {
  activeCategory: string;
  activeQuery: string;
  activeSort: string;
}

export function BlogFilterBar({
  activeCategory,
  activeQuery,
  activeSort,
}: BlogFilterBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(activeQuery);
  const [category, setCategory] = useState(activeCategory);
  const [sort, setSort] = useState(activeSort);

  useEffect(() => {
    setQuery(activeQuery);
    setCategory(activeCategory);
    setSort(activeSort);
  }, [activeCategory, activeQuery, activeSort]);

  const navigateWithFilters = useCallback(
    (next: { query?: string; category?: string; sort?: string }) => {
      const q = next.query !== undefined ? next.query : query;
      const cat = next.category !== undefined ? next.category : category;
      const s = next.sort !== undefined ? next.sort : sort;

      const params = new URLSearchParams();
      if (cat && cat !== "All") params.set("category", cat);
      if (q.trim()) params.set("query", q.trim());
      if (s && s !== "newest") params.set("sort", s);

      const url = params.toString() ? `/blogs?${params.toString()}` : "/blogs";
      router.push(url);
    },
    [query, category, sort, router]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithFilters({ query });
  };

  const hasActiveFilters =
    category !== "All" || query.trim() !== "" || sort !== "newest";

  return (
    <div className="bg-white rounded-2xl shadow-lg shadow-primary-950/5 border border-neutral-200 p-4 sm:p-5">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
      >
        {/* Search Input */}
        <div className="md:col-span-5 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, CDA sectors, topics..."
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-4 py-2.5 text-sm font-medium text-primary-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 transition-all"
          />
        </div>

        {/* Category Dropdown */}
        <div className="md:col-span-3 relative">
          <SlidersHorizontal className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-accent-500 pointer-events-none" />
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              const val = e.target.value;
              setCategory(val);
              navigateWithFilters({ category: val });
            }}
            className="w-full appearance-none rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-9 py-2.5 text-sm font-semibold text-primary-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer transition-all"
          >
            <option value="All">All Categories</option>
            {BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
        </div>

        {/* Sort Dropdown */}
        <div className="md:col-span-2 relative">
          <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary-500 pointer-events-none" />
          <select
            aria-label="Sort articles"
            value={sort}
            onChange={(e) => {
              const val = e.target.value;
              setSort(val);
              navigateWithFilters({ sort: val });
            }}
            className="w-full appearance-none rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-8 py-2.5 text-sm font-semibold text-primary-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 cursor-pointer transition-all"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="shortest">Quickest Read</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
        </div>

        {/* Submit / Reset */}
        <div className="md:col-span-2 flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Search
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setSort("newest");
                router.push("/blogs");
              }}
              title="Reset filters"
              className="p-2.5 rounded-xl border border-neutral-200 text-neutral-500 hover:text-primary-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
