import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, Calendar, ArrowRight, Search, User } from "lucide-react";
import { getPublishedBlogs } from "@/app/actions/blogs";
import { BLOG_CATEGORIES } from "@/config/blogs";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Real Estate Blogs & Market Insights | Islamabad CDA Sectors",
  description:
    "Read expert real estate insights, CDA sector guides, rental tips, and property investment articles from Imperial Home Real Estate in Islamabad.",
  alternates: {
    canonical: `${siteConfig.url}/blogs`,
  },
  openGraph: {
    title: "Real Estate Blogs & Market Insights | Imperial Home Real Estate",
    description:
      "Expert real estate insights, CDA sector guides, rental advisory, and property investment articles across Islamabad.",
    url: `${siteConfig.url}/blogs`,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Real Estate Blogs & Market Insights | Imperial Home Real Estate",
    description:
      "Expert real estate insights and CDA sector guides from Imperial Home Real Estate.",
  },
};

interface BlogsPageProps {
  searchParams: Promise<{ category?: string; query?: string }>;
}

export default async function BlogsPage({ searchParams }: BlogsPageProps) {
  const resolved = await searchParams;
  const activeCategory = resolved.category || "All";
  const activeQuery = resolved.query || "";

  const blogs = await getPublishedBlogs({
    category: activeCategory,
    query: activeQuery,
  });

  const filterCategories = ["All", ...BLOG_CATEGORIES];

  return (
    <main className="min-h-screen bg-neutral-50 pb-24">
      {/* Typographic Editorial Hero (No Images) */}
      <section className="bg-primary-950 text-white py-20 sm:py-28 border-b border-primary-900 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-accent-500/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-300 mb-5">
            <BookOpen className="h-3.5 w-3.5" />
            Real Estate Journal
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            Insights &amp; Market Guides
          </h1>
          <p className="text-base sm:text-lg text-primary-200 max-w-2xl mx-auto leading-relaxed">
            Practical commentary, CDA sector breakdowns, and sell, rent, and purchase guidance across all CDA sectors in Islamabad.
          </p>
        </div>
      </section>

      {/* Search & Category Filter Bar */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-7 relative z-20">
        <div className="bg-white rounded-2xl shadow-lg shadow-primary-950/5 border border-neutral-200 p-4 sm:p-5 space-y-4">
          <form action="/blogs" method="GET" className="flex flex-col sm:flex-row gap-3">
            {activeCategory !== "All" && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                name="query"
                defaultValue={activeQuery}
                placeholder="Search articles by keyword, CDA sector, or topic..."
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-4 py-2.5 text-sm font-medium text-primary-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-bold transition-colors shrink-0 cursor-pointer"
            >
              Search Articles
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {filterCategories.map((cat) => {
              const isSelected = activeCategory === cat;
              const params = new URLSearchParams();
              if (cat !== "All") params.set("category", cat);
              if (activeQuery) params.set("query", activeQuery);
              const href = params.toString() ? `/blogs?${params.toString()}` : "/blogs";

              return (
                <Link
                  key={cat}
                  href={href}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-primary-900 text-white shadow-xs"
                      : "bg-neutral-100 text-primary-700 hover:bg-neutral-200"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Text-Only Articles Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12">
        {blogs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-neutral-200 p-14 text-center max-w-2xl mx-auto shadow-xs">
            <BookOpen className="h-10 w-10 text-neutral-300 mx-auto mb-3" />
            <h2 className="text-lg font-extrabold text-primary-950">
              No Articles Published Yet
            </h2>
            <p className="text-sm text-primary-600 mt-2 mb-6">
              {activeQuery || activeCategory !== "All"
                ? "No articles matched your current filter. Try resetting your search."
                : "New market insights and Islamabad property guides will appear here soon."}
            </p>
            {(activeQuery || activeCategory !== "All") && (
              <Link
                href="/blogs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-900 text-white text-xs font-bold hover:bg-primary-800 transition-colors"
              >
                View All Blogs
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <Link
                key={blog.id}
                href={`/blogs/${blog.slug}`}
                className="group bg-white rounded-3xl border border-neutral-200 p-7 shadow-xs hover:shadow-xl hover:shadow-primary-900/5 hover:border-accent-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent-50 text-accent-700 text-[11px] font-bold uppercase tracking-wider border border-accent-100">
                      {blog.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400">
                      <Clock className="h-3.5 w-3.5" />
                      {blog.readTime} min
                    </span>
                  </div>

                  <h2 className="text-xl font-extrabold text-primary-950 group-hover:text-accent-600 transition-colors leading-snug mb-3 line-clamp-2">
                    {blog.title}
                  </h2>

                  <p className="text-sm text-primary-600 leading-relaxed line-clamp-4">
                    {blog.excerpt}
                  </p>
                </div>

                <div className="pt-5 mt-6 border-t border-neutral-100 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 text-neutral-500 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-neutral-400" />
                      {blog.authorName || blog.author?.name || "Imperial Home"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                      {new Date(blog.publishedAt).toLocaleDateString("en-PK", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-bold text-accent-600 group-hover:translate-x-1 transition-transform shrink-0">
                    Read
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
